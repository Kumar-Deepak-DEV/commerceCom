import {
  signInAsPlaceholderAdminAction,
  signInAsPlaceholderCustomerAction,
  signOutPlaceholderAction,
} from "@/app/admin/actions";
import type { PlaceholderRole } from "@/lib/auth/admin";

interface PlaceholderAuthBannerProps {
  role: PlaceholderRole | null;
}

/**
 * Displays the current isolated placeholder authorization state and lets testers
 * switch between Admin, Customer (403 Forbidden), and Signed-Out (401 Unauthorized).
 */
export default function PlaceholderAuthBanner({
  role,
}: PlaceholderAuthBannerProps) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Placeholder Authorization (Server-Verified HttpOnly Cookie)
          </p>
          <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
            Current role:{" "}
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
              {role ?? "signed-out"}
            </span>
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Every Server Action and mutating API Route Handler verifies this role on the
            server independently of UI controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form action={signInAsPlaceholderAdminAction}>
            <button
              type="submit"
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                role === "admin"
                  ? "bg-emerald-700 text-white"
                  : "bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
              }`}
            >
              Use Admin Role
            </button>
          </form>

          <form action={signInAsPlaceholderCustomerAction}>
            <button
              type="submit"
              className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                role === "customer"
                  ? "border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                  : "border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              }`}
            >
              Use Customer Role (403)
            </button>
          </form>

          <form action={signOutPlaceholderAction}>
            <button
              type="submit"
              className="rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Sign Out (401)
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
