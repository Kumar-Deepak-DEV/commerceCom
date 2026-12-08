"use client";

import { useActionState, useState } from "react";
import {
  adminOrderTransitionAction,
  type OrderTransitionActionState,
} from "@/actions/order.actions";
import type { TransitionRule } from "@/lib/order-status";

interface AdminOrderActionsClientProps {
  orderId: string;
  allowedRules: TransitionRule[];
}

const initialState: OrderTransitionActionState = {
  success: false,
  message: "",
};

/**
 * Admin order status controls displaying ONLY allowed transitions from the shared state machine.
 */
export default function AdminOrderActionsClient({
  orderId,
  allowedRules,
}: AdminOrderActionsClientProps) {
  const [confirmingRule, setConfirmingRule] = useState<TransitionRule | null>(
    null
  );
  const [note, setNote] = useState("");

  const boundAction = adminOrderTransitionAction.bind(null, orderId);
  const [state, formAction, pending] = useActionState(boundAction, initialState);

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Allowed Order Transitions</h2>
        <span className="text-xs text-slate-500">
          Enforced on server via shared transition rules
        </span>
      </div>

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

      {allowedRules.length === 0 ? (
        <p className="text-xs text-slate-500">
          No further admin transitions are available for this order status.
        </p>
      ) : !confirmingRule ? (
        <div className="flex flex-wrap gap-3">
          {allowedRules.map((rule) => (
            <button
              key={rule.to}
              type="button"
              onClick={() => {
                setConfirmingRule(rule);
                setNote("");
              }}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                rule.tone === "success"
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : rule.tone === "danger"
                    ? "bg-rose-600 text-white hover:bg-rose-700"
                    : rule.tone === "warning"
                      ? "bg-amber-600 text-white hover:bg-amber-700"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
              }`}
            >
              {rule.label}
            </button>
          ))}
        </div>
      ) : (
        <form
          action={formAction}
          className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <input type="hidden" name="targetStatus" value={confirmingRule.to} />
          <p className="text-sm font-semibold">{confirmingRule.confirmPrompt}</p>

          <div>
            <label
              htmlFor="admin-order-note"
              className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {confirmingRule.requiresReason ? (
                <>
                  Reason / Note <span className="text-red-600">*</span>
                </>
              ) : (
                "Optional Note"
              )}
            </label>
            <input
              id="admin-order-note"
              name="note"
              type="text"
              required={confirmingRule.requiresReason}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                confirmingRule.requiresReason
                  ? "Required reason for this action..."
                  : "Optional fulfillment note..."
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {pending ? "Updating..." : `Confirm ${confirmingRule.label}`}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setConfirmingRule(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
