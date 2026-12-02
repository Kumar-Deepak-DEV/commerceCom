import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
        Route Group: (support) &bull; URL: /about &bull; Static Rendering
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">About CommerceCom</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        CommerceCom is a modern Next.js App Router e-commerce storefront showcasing
        static, dynamic, SSG, and ISR rendering strategies.
      </p>

      <div className="mt-8 space-y-4 rounded-xl border border-zinc-200 bg-white p-6 text-sm leading-6 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
        <p>
          Our catalog serves thousands of items across Electronics, Kitchen, Fitness,
          Home, and daily essentials through a dedicated Express API.
        </p>
        <p>
          Need assistance or want to review our storefront policies? Visit{" "}
          <Link
            href="/contact"
            className="font-medium text-zinc-900 underline dark:text-zinc-100"
          >
            Contact
          </Link>{" "}
          or{" "}
          <Link
            href="/terms"
            className="font-medium text-zinc-900 underline dark:text-zinc-100"
          >
            Terms &amp; Conditions
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
