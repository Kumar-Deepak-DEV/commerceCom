import Link from "next/link";
import AdminDeleteReviewButton from "@/components/admin/AdminDeleteReviewButton";
import { listAllReviewsForAdmin } from "@/lib/services/review.service";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await listAllReviewsForAdmin(50);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Customer Reviews</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Moderate reviews across the catalog. Deleting a review automatically
          recalculates the product&apos;s average rating.
        </p>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-950">
          No customer reviews have been submitted yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Link
                    href={`/products/${review.productId}`}
                    className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    {review.productName}
                  </Link>
                  <span className="text-slate-400">&bull;</span>
                  <span className="font-medium">{review.userName}</span>
                  <span className="font-mono text-amber-600">
                    {"★".repeat(review.rating)}
                  </span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  {review.comment}
                </p>
                <p className="text-[11px] text-slate-400">
                  {new Date(review.createdAt).toLocaleString()}
                </p>
              </div>

              <AdminDeleteReviewButton
                reviewId={review.id}
                productId={review.productId}
              />
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
