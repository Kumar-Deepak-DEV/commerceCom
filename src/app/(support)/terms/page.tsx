import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <Navbar />

      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Route Group: (support) &bull; URL: /terms
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Terms and Conditions</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Please review the storefront policies governing orders, returns, and customer usage.
        </p>

        <div className="mt-8 space-y-6 rounded-xl border border-zinc-200 bg-white p-6 text-sm leading-6 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              1. Orders &amp; Availability
            </h2>
            <p className="mt-1">
              All product listings displayed on CommerceCom are subject to availability.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              2. Shipping &amp; Returns
            </h2>
            <p className="mt-1">
              Eligible items may be returned within 30 days of delivery in original condition.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              3. Customer Support
            </h2>
            <p className="mt-1">
              Questions regarding these terms can be directed through our{" "}
              <Link href="/contact" className="font-medium text-zinc-900 underline dark:text-zinc-100">
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
