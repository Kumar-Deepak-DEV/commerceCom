"use client";

import { useActionState, useState } from "react";
import {
  type OrderTransitionActionState,
  userOrderTransitionAction,
} from "@/actions/order.actions";
import type { TransitionRule } from "@/lib/order-status";

interface UserOrderActionsClientProps {
  orderId: string;
  allowedRules: TransitionRule[];
}

const initialState: OrderTransitionActionState = {
  success: false,
  message: "",
};

/**
 * Customer order action controls (Cancel Order / Request Return) driven strictly
 * by the shared transition rules with confirmation and reason input.
 */
export default function UserOrderActionsClient({
  orderId,
  allowedRules,
}: UserOrderActionsClientProps) {
  const [selectedRule, setSelectedRule] = useState<TransitionRule | null>(null);
  const [note, setNote] = useState("");

  const boundAction = userOrderTransitionAction.bind(null, orderId);
  const [state, formAction, pending] = useActionState(boundAction, initialState);

  if (allowedRules.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-base font-semibold">Order Actions</h2>

      {state.message && (
        <p
          role={state.success ? "status" : "alert"}
          className={`rounded-lg px-3.5 py-2 text-xs font-medium ${
            state.success
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
              : "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
          }`}
        >
          {state.message}
        </p>
      )}

      {!selectedRule ? (
        <div className="flex flex-wrap gap-3">
          {allowedRules.map((rule) => (
            <button
              key={rule.to}
              type="button"
              onClick={() => {
                setSelectedRule(rule);
                setNote("");
              }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                rule.tone === "danger"
                  ? "border border-red-300 text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
                  : "border border-amber-300 text-amber-800 hover:bg-amber-50 dark:border-amber-900/60 dark:text-amber-300 dark:hover:bg-amber-950/40"
              }`}
            >
              {rule.label}
            </button>
          ))}
        </div>
      ) : (
        <form
          action={formAction}
          className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950"
        >
          <input type="hidden" name="targetStatus" value={selectedRule.to} />
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {selectedRule.confirmPrompt}
          </p>

          <div>
            <label
              htmlFor="user-order-reason"
              className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Reason <span className="text-red-600">*</span>
            </label>
            <textarea
              id="user-order-reason"
              name="note"
              rows={2}
              required={selectedRule.requiresReason}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Please tell us why..."
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              {pending ? "Processing..." : `Confirm ${selectedRule.label}`}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setSelectedRule(null)}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
