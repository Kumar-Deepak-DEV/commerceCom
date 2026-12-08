import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { buildProductLookupQuery } from "@/lib/services/product.service";
import OrderModel from "@/models/Order";
import ProductModel from "@/models/Product";
import ReviewModel from "@/models/Review";
import "@/models/User";

export interface ReviewDTO {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userImage: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
}

interface RawReviewDoc {
  _id: unknown;
  product: unknown;
  user:
    | {
        _id?: unknown;
        name?: string;
        image?: string;
      }
    | unknown;
  rating: number;
  comment: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

async function resolveProductObjectId(productIdOrSlug: string): Promise<mongoose.Types.ObjectId | null> {
  await connectToDatabase();
  const doc = await ProductModel.findOne(buildProductLookupQuery(productIdOrSlug))
    .select("_id")
    .lean<{ _id: mongoose.Types.ObjectId } | null>();
  return doc?._id ?? null;
}

function serializeReview(doc: RawReviewDoc): ReviewDTO {
  const userObj =
    doc.user && typeof doc.user === "object" && "name" in doc.user
      ? (doc.user as { _id?: unknown; name?: string; image?: string })
      : null;

  return {
    id: String(doc._id),
    productId: String(doc.product),
    userId: userObj?._id ? String(userObj._id) : String(doc.user),
    userName: userObj?.name || "Verified Customer",
    userImage: userObj?.image || "",
    rating: Number(doc.rating) || 5,
    comment: doc.comment,
    verifiedPurchase: true,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : new Date().toISOString(),
  };
}

/**
 * Recalculate average rating and numReviews on Product after any review mutation.
 */
export async function recalculateProductRating(
  productObjectId: mongoose.Types.ObjectId
): Promise<{ rating: number; numReviews: number }> {
  const stats = await ReviewModel.aggregate<{
    avgRating: number;
    count: number;
  }>([
    { $match: { product: productObjectId } },
    {
      $group: {
        _id: null,
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const count = stats[0]?.count ?? 0;
  const avg = count > 0 ? Math.round((stats[0]?.avgRating ?? 0) * 10) / 10 : 0;

  await ProductModel.updateOne(
    { _id: productObjectId },
    { $set: { rating: avg, numReviews: count } }
  );

  return { rating: avg, numReviews: count };
}

/**
 * Check if a user has at least one DELIVERED order containing this product.
 */
export async function hasUserDeliveredProduct(
  userId: string,
  productObjectId: mongoose.Types.ObjectId
): Promise<boolean> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return false;
  await connectToDatabase();

  const exists = await OrderModel.exists({
    user: new mongoose.Types.ObjectId(userId),
    status: "DELIVERED",
    "items.product": productObjectId,
  });

  return Boolean(exists);
}

/**
 * List reviews for a product (newest first) along with summary stats.
 */
export async function listProductReviews(productIdOrSlug: string): Promise<{
  productObjectId: string | null;
  reviews: ReviewDTO[];
  averageRating: number;
  numReviews: number;
}> {
  const productOid = await resolveProductObjectId(productIdOrSlug);
  if (!productOid) {
    return {
      productObjectId: null,
      reviews: [],
      averageRating: 0,
      numReviews: 0,
    };
  }

  const [docs, product] = await Promise.all([
    ReviewModel.find({ product: productOid })
      .populate("user", "name image")
      .sort({ createdAt: -1 })
      .lean<RawReviewDoc[]>(),
    ProductModel.findById(productOid)
      .select("rating numReviews")
      .lean<{ rating?: number; numReviews?: number } | null>(),
  ]);

  return {
    productObjectId: String(productOid),
    reviews: docs.map(serializeReview),
    averageRating: Number(product?.rating ?? 0),
    numReviews: Number(product?.numReviews ?? docs.length),
  };
}

/**
 * Check whether the current user can review this product and return any existing review.
 */
export async function getUserReviewContext(
  userId: string | null,
  productIdOrSlug: string
): Promise<{ canReview: boolean; existingReview: ReviewDTO | null }> {
  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return { canReview: false, existingReview: null };
  }

  const productOid = await resolveProductObjectId(productIdOrSlug);
  if (!productOid) {
    return { canReview: false, existingReview: null };
  }

  const [delivered, existing] = await Promise.all([
    hasUserDeliveredProduct(userId, productOid),
    ReviewModel.findOne({ product: productOid, user: userId })
      .populate("user", "name image")
      .lean<RawReviewDoc | null>(),
  ]);

  return {
    canReview: delivered,
    existingReview: existing ? serializeReview(existing) : null,
  };
}

/**
 * Create a review (verified buyers with a DELIVERED order only; 1 review per user per product).
 */
export async function createProductReview(params: {
  userId: string;
  productId: string;
  rating: number;
  comment: string;
}): Promise<
  | { ok: true; status: 201; review: ReviewDTO }
  | { ok: false; status: 403 | 404 | 409; message: string }
> {
  const productOid = await resolveProductObjectId(params.productId);
  if (!productOid) {
    return { ok: false, status: 404, message: "Product not found." };
  }

  const eligible = await hasUserDeliveredProduct(params.userId, productOid);
  if (!eligible) {
    return {
      ok: false,
      status: 403,
      message: "Only customers who have received this product (Delivered order) can review it.",
    };
  }

  const existing = await ReviewModel.findOne({
    product: productOid,
    user: params.userId,
  });
  if (existing) {
    return {
      ok: false,
      status: 409,
      message: "You have already reviewed this product. You can edit your existing review instead.",
    };
  }

  const created = await ReviewModel.create({
    product: productOid,
    user: new mongoose.Types.ObjectId(params.userId),
    rating: params.rating,
    comment: params.comment.trim(),
  });

  await recalculateProductRating(productOid);

  const populated = await ReviewModel.findById(created._id)
    .populate("user", "name image")
    .lean<RawReviewDoc>();

  return {
    ok: true,
    status: 201,
    review: serializeReview(populated!),
  };
}

/**
 * Update the current user's own review.
 */
export async function updateProductReview(params: {
  reviewId: string;
  userId: string;
  rating: number;
  comment: string;
}): Promise<
  | { ok: true; status: 200; productId: string }
  | { ok: false; status: 403 | 404; message: string }
> {
  if (!mongoose.Types.ObjectId.isValid(params.reviewId)) {
    return { ok: false, status: 404, message: "Review not found." };
  }

  await connectToDatabase();
  const review = await ReviewModel.findById(params.reviewId);
  if (!review) {
    return { ok: false, status: 404, message: "Review not found." };
  }

  if (String(review.user) !== params.userId) {
    return {
      ok: false,
      status: 403,
      message: "You can only edit your own reviews.",
    };
  }

  review.rating = params.rating;
  review.comment = params.comment.trim();
  await review.save();
  await recalculateProductRating(review.product);

  return { ok: true, status: 200, productId: String(review.product) };
}

/**
 * Delete a review (owner or ADMIN).
 */
export async function deleteProductReview(params: {
  reviewId: string;
  actorId: string;
  actorRole: "USER" | "ADMIN";
}): Promise<
  | { ok: true; status: 200; productId: string }
  | { ok: false; status: 403 | 404; message: string }
> {
  if (!mongoose.Types.ObjectId.isValid(params.reviewId)) {
    return { ok: false, status: 404, message: "Review not found." };
  }

  await connectToDatabase();
  const review = await ReviewModel.findById(params.reviewId);
  if (!review) {
    return { ok: false, status: 404, message: "Review not found." };
  }

  if (params.actorRole !== "ADMIN" && String(review.user) !== params.actorId) {
    return {
      ok: false,
      status: 403,
      message: "You can only delete your own reviews.",
    };
  }

  const productOid = review.product;
  await ReviewModel.deleteOne({ _id: review._id });
  await recalculateProductRating(productOid);

  return { ok: true, status: 200, productId: String(productOid) };
}

/**
 * Admin: List recent reviews across all products with product and user info.
 */
export async function listAllReviewsForAdmin(limit: number = 50): Promise<
  (ReviewDTO & { productName: string })[]
> {
  await connectToDatabase();

  const docs = await ReviewModel.find()
    .populate("user", "name image")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean<
      (RawReviewDoc & {
        product: { _id?: unknown; name?: string } | unknown;
      })[]
    >();

  return docs.map((doc) => {
    const prodObj =
      doc.product && typeof doc.product === "object" && "name" in doc.product
        ? (doc.product as { _id?: unknown; name?: string })
        : null;

    const base = serializeReview({
      ...doc,
      product: prodObj?._id ?? doc.product,
    });

    return {
      ...base,
      productName: prodObj?.name || "Deleted Product",
    };
  });
}
