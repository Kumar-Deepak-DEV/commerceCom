import ReviewFormClient from "@/components/store/ReviewFormClient";
import { listProductReviews } from "@/lib/services/review.service";

interface ProductReviewsSectionProps {
  productId: string;
}

/**
 * Async Server Component streamed inside Suspense on /products/[id].
 * Keeps /products/[id] SSG+ISR safe by not reading cookies() during static generation.
 */
export default async function ProductReviewsSection({
  productId,
}: ProductReviewsSectionProps) {
  const reviewSummary = await listProductReviews(productId);

  return (
    <section className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Customer Reviews
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Average rating:{" "}
            <strong className="text-zinc-900 dark:text-zinc-100">
              ★ {reviewSummary.averageRating.toFixed(1)} / 5.0
            </strong>{" "}
            &bull; {reviewSummary.numReviews}{" "}
            {reviewSummary.numReviews === 1 ? "review" : "reviews"}
          </p>
        </div>
      </div>

      <ReviewFormClient
        productId={reviewSummary.productObjectId ?? productId}
      />

      {reviewSummary.reviews.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          No customer reviews yet. Verified buyers can leave the first review after delivery.
        </p>
      ) : (
        <div className="space-y-3">
          {reviewSummary.reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {review.userName}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    Verified Purchase
                  </span>
                </div>
                <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  {"★".repeat(review.rating)}
                  {"☆".repeat(Math.max(0, 5 - review.rating))} &bull;{" "}
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">
                {review.comment}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
