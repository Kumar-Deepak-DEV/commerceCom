"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useActionState, useEffect, useState, useTransition } from "react";
import {
  createReviewAction,
  deleteReviewAction,
  type ReviewActionState,
  updateReviewAction,
} from "@/actions/review.actions";
import type { ReviewDTO } from "@/lib/services/review.service";

interface ReviewFormClientProps {
  productId: string;
}

const initialReviewState: ReviewActionState = {
  success: false,
  message: "",
};

/**
 * Client-side verified-buyer review creation, editing, and deletion controls.
 */
export default function ReviewFormClient({ productId }: ReviewFormClientProps) {
  const { status } = useSession();
  const [loadedProductId, setLoadedProductId] = useState<string | null>(null);
  const [canReview, setCanReview] = useState(false);
  const [existingReview, setExistingReview] = useState<ReviewDTO | null>(null);
  const [editing, setEditing] = useState(false);
  const [deleteMsg, setDeleteMsg] = useState<string | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const boundCreate = createReviewAction.bind(null, productId);
  const [createState, createFormAction, creating] = useActionState(
    boundCreate,
    initialReviewState
  );

  const boundUpdate = existingReview
    ? updateReviewAction.bind(null, existingReview.id, productId)
    : boundCreate;
  const [updateState, updateFormAction, updating] = useActionState(
    boundUpdate,
    initialReviewState
  );

  useEffect(() => {
    if (status !== "authenticated") {
      return;
    }

    let active = true;

    fetch(`/api/products/${encodeURIComponent(productId)}/reviews?checkEligibility=1`, {
      cache: "no-store",
    })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as {
          canReview?: boolean;
          existingReview?: ReviewDTO | null;
        };
        if (!active) return;
        setCanReview(Boolean(data.canReview));
        setExistingReview(data.existingReview ?? null);
        setLoadedProductId(productId);
      })
      .catch(() => {
        if (active) setLoadedProductId(productId);
      });

    return () => {
      active = false;
    };
  }, [status, productId, createState.success, updateState.success]);

  const checking = status === "authenticated" && loadedProductId !== productId;

  if (status !== "authenticated") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
        <span>
          Sign in with an account that has received this product (Delivered order) to write a verified review.
        </span>
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(`/products/${productId}`)}`}
          className="font-semibold text-zinc-900 underline dark:text-zinc-100"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (checking) {
    return (
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        Checking verified purchase eligibility...
      </p>
    );
  }

  if (!canReview && !existingReview) {
    return (
      <p className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
        Only verified buyers with a <strong>Delivered</strong> order containing this product can submit a review.
      </p>
    );
  }

  if (existingReview && !editing) {
    return (
      <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Your Verified Purchase Review ({existingReview.rating} / 5 ★)
            </p>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              {existingReview.comment}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Edit Review
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => {
                setDeleteMsg(null);
                startDeleteTransition(async () => {
                  const res = await deleteReviewAction(existingReview.id, productId);
                  setDeleteMsg(res.message);
                  if (res.success) {
                    setExistingReview(null);
                  }
                });
              }}
              className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
        {deleteMsg && (
          <p role="status" className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {deleteMsg}
          </p>
        )}
      </div>
    );
  }

  const activeState = existingReview ? updateState : createState;
  const activeFormAction = existingReview ? updateFormAction : createFormAction;
  const activePending = existingReview ? updating : creating;
  const ratingError = activeState.fieldErrors?.rating?.[0];
  const commentError = activeState.fieldErrors?.comment?.[0];

  return (
    <form
      action={activeFormAction}
      className="space-y-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {existingReview ? "Edit Your Review" : "Write a Verified Review"}
        </h3>
        {existingReview && (
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="text-xs text-zinc-500 underline hover:text-zinc-800"
          >
            Cancel
          </button>
        )}
      </div>

      {activeState.message && (
        <p
          role={activeState.success ? "status" : "alert"}
          className={`rounded-lg px-3 py-2 text-xs font-medium ${
            activeState.success
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
              : "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
          }`}
        >
          {activeState.message}
        </p>
      )}

      <div>
        <label
          htmlFor="review-rating"
          className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
        >
          Rating (1–5)
        </label>
        <select
          id="review-rating"
          name="rating"
          defaultValue={activeState.values?.rating ?? existingReview?.rating ?? 5}
          aria-describedby={ratingError ? "review-rating-error" : undefined}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        >
          <option value="5">5 — Excellent</option>
          <option value="4">4 — Very Good</option>
          <option value="3">3 — Good</option>
          <option value="2">2 — Fair</option>
          <option value="1">1 — Poor</option>
        </select>
        {ratingError && (
          <p id="review-rating-error" role="alert" className="mt-1 text-xs text-red-600">
            {ratingError}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="review-comment"
          className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
        >
          Review Comment
        </label>
        <textarea
          id="review-comment"
          name="comment"
          rows={3}
          required
          minLength={5}
          maxLength={1500}
          defaultValue={activeState.values?.comment ?? existingReview?.comment ?? ""}
          placeholder="Share how this product performed for you..."
          aria-describedby={commentError ? "review-comment-error" : undefined}
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
        {commentError && (
          <p id="review-comment-error" role="alert" className="mt-1 text-xs text-red-600">
            {commentError}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={activePending}
        className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        {activePending
          ? "Saving Review..."
          : existingReview
            ? "Save Review"
            : "Submit Review"}
      </button>
    </form>
  );
}
