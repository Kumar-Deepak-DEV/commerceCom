"use client";

import { useActionState, useState } from "react";
import {
  type DeleteActionState,
  deleteProductAction,
} from "@/actions/product.actions";

interface DeleteProductButtonProps {
  productId: string;
  productName: string;
  redirectAfterDelete?: boolean;
}

const initialDeleteState: DeleteActionState = {
  success: false,
  message: "",
};

/**
 * Two-step intentional Delete control backed by the deleteProductAction Server Action.
 */
export default function DeleteProductButton({
  productId,
  productName,
  redirectAfterDelete = false,
}: DeleteProductButtonProps) {
  const [confirming, setConfirming] = useState(false);

  const boundDeleteAction = deleteProductAction.bind(
    null,
    productId,
    redirectAfterDelete
  );
  const [state, formAction, pending] = useActionState(
    boundDeleteAction,
    initialDeleteState
  );

  return (
    <div className="inline-flex flex-col items-start gap-1.5">
      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 dark:border-red-900/70 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          Delete
        </button>
      ) : (
        <form action={formAction} className="inline-flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-red-700 dark:text-red-400">
            Delete &ldquo;{productName}&rdquo;?
          </span>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Deleting..." : "Confirm Delete"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirming(false)}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
        </form>
      )}

      {state.message && (
        <p
          role={state.success ? "status" : "alert"}
          className={`text-xs font-medium ${
            state.success
              ? "text-emerald-700 dark:text-emerald-400"
              : "text-red-600 dark:text-red-400"
          }`}
        >
          {state.message}
        </p>
      )}
    </div>
  );
}
