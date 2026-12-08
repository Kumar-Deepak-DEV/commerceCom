"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireActionUser } from "@/lib/auth-helpers";
import {
  createProductReview,
  deleteProductReview,
  updateProductReview,
} from "@/lib/services/review.service";
import { reviewSchema } from "@/lib/validations/review.schema";

export interface ReviewActionState {
  success: boolean;
  message: string;
  fieldErrors?: Partial<Record<"rating" | "comment", string[]>>;
  values?: {
    rating: number;
    comment: string;
  };
}

function revalidateReviewPaths(productId: string) {
  revalidatePath(`/products/${productId}`);
  revalidatePath("/products");
  revalidatePath("/admin/reviews");
  revalidateTag("products", { expire: 0 });
}

/**
 * Server Action: Create a verified-purchase product review.
 */
export async function createReviewAction(
  productId: string,
  _prevState: ReviewActionState,
  formData: FormData
): Promise<ReviewActionState> {
  const rawRating = Number(formData.get("rating"));
  const rawComment =
    typeof formData.get("comment") === "string" ? String(formData.get("comment")) : "";

  const auth = await requireActionUser();
  if (!auth.ok || !auth.user) {
    return {
      success: false,
      message: auth.message,
      values: { rating: Number.isFinite(rawRating) ? rawRating : 5, comment: rawComment },
    };
  }

  const parsed = reviewSchema.safeParse({
    rating: rawRating,
    comment: rawComment,
  });

  if (!parsed.success) {
    const fieldErrors: ReviewActionState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key === "rating" || key === "comment") {
        fieldErrors[key] ??= [];
        fieldErrors[key].push(issue.message);
      }
    }
    return {
      success: false,
      message: "Please fix the review validation errors.",
      fieldErrors,
      values: { rating: Number.isFinite(rawRating) ? rawRating : 5, comment: rawComment },
    };
  }

  try {
    const result = await createProductReview({
      userId: auth.user.id,
      productId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });

    if (!result.ok) {
      return {
        success: false,
        message: result.message,
        values: { rating: parsed.data.rating, comment: parsed.data.comment },
      };
    }

    revalidateReviewPaths(productId);
    return {
      success: true,
      message: "Thank you! Your review has been published.",
    };
  } catch (error) {
    console.error("createReviewAction failed:", error);
    return {
      success: false,
      message: "Unable to publish review right now.",
      values: { rating: parsed.data.rating, comment: parsed.data.comment },
    };
  }
}

/**
 * Server Action: Update the authenticated user's own review.
 */
export async function updateReviewAction(
  reviewId: string,
  productId: string,
  _prevState: ReviewActionState,
  formData: FormData
): Promise<ReviewActionState> {
  const rawRating = Number(formData.get("rating"));
  const rawComment =
    typeof formData.get("comment") === "string" ? String(formData.get("comment")) : "";

  const auth = await requireActionUser();
  if (!auth.ok || !auth.user) {
    return {
      success: false,
      message: auth.message,
      values: { rating: Number.isFinite(rawRating) ? rawRating : 5, comment: rawComment },
    };
  }

  const parsed = reviewSchema.safeParse({
    rating: rawRating,
    comment: rawComment,
  });

  if (!parsed.success) {
    const fieldErrors: ReviewActionState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key === "rating" || key === "comment") {
        fieldErrors[key] ??= [];
        fieldErrors[key].push(issue.message);
      }
    }
    return {
      success: false,
      message: "Please fix the review validation errors.",
      fieldErrors,
      values: { rating: Number.isFinite(rawRating) ? rawRating : 5, comment: rawComment },
    };
  }

  try {
    const result = await updateProductReview({
      reviewId,
      userId: auth.user.id,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });

    if (!result.ok) {
      return {
        success: false,
        message: result.message,
        values: { rating: parsed.data.rating, comment: parsed.data.comment },
      };
    }

    revalidateReviewPaths(productId);
    return {
      success: true,
      message: "Your review has been updated.",
    };
  } catch (error) {
    console.error("updateReviewAction failed:", error);
    return {
      success: false,
      message: "Unable to update review right now.",
      values: { rating: parsed.data.rating, comment: parsed.data.comment },
    };
  }
}

/**
 * Server Action: Delete a review (owner or ADMIN).
 */
export async function deleteReviewAction(
  reviewId: string,
  productId: string
): Promise<ReviewActionState> {
  const auth = await requireActionUser();
  if (!auth.ok || !auth.user) {
    return { success: false, message: auth.message };
  }

  try {
    const result = await deleteProductReview({
      reviewId,
      actorId: auth.user.id,
      actorRole: auth.user.role,
    });

    if (!result.ok) {
      return { success: false, message: result.message };
    }

    revalidateReviewPaths(productId);
    return {
      success: true,
      message: "Review deleted.",
    };
  } catch (error) {
    console.error("deleteReviewAction failed:", error);
    return {
      success: false,
      message: "Unable to delete review right now.",
    };
  }
}
