import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  getUserReviewContext,
  listProductReviews,
} from "@/lib/services/review.service";

interface ReviewRouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/products/[id]/reviews
 * Public endpoint returning product reviews and summary rating (plus optional user eligibility check).
 */
export async function GET(request: NextRequest, context: ReviewRouteContext) {
  try {
    const { id } = await context.params;
    const data = await listProductReviews(id);

    if (!data.productObjectId) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const checkEligibility =
      request.nextUrl.searchParams.get("checkEligibility") === "1";

    if (checkEligibility) {
      const user = await getCurrentUser();
      const contextData = await getUserReviewContext(user?.id ?? null, id);
      return NextResponse.json(
        {
          reviews: data.reviews,
          averageRating: data.averageRating,
          numReviews: data.numReviews,
          canReview: contextData.canReview,
          existingReview: contextData.existingReview,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        reviews: data.reviews,
        averageRating: data.averageRating,
        numReviews: data.numReviews,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/products/[id]/reviews failed:", error);
    return NextResponse.json(
      { error: "Unable to load product reviews right now." },
      { status: 500 }
    );
  }
}
