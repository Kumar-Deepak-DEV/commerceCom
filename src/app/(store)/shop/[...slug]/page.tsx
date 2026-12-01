import Link from "next/link";
import Navbar from "@/components/Navbar";

const sampleShopPaths = [
  "/shop/electronics",
  "/shop/electronics/mobile",
  "/shop/electronics/mobile/android",
];

export default async function ShopCatchAllPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <Navbar />

      <main className="mx-auto max-w-4xl px-6 py-10">
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Catch-All Route: /shop/[...slug]
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          Shop Category Explorer
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Matched path: <code className="font-mono">/shop/{slug.join("/")}</code>
        </p>

        <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold">
            Matched Segments ({slug.length})
          </h2>
          <ol className="mt-4 space-y-2">
            {slug.map((segment, index) => (
              <li
                key={`${segment}-${index}`}
                className="flex items-center gap-3 rounded-lg bg-zinc-50 px-4 py-2 font-mono text-sm dark:bg-zinc-950"
              >
                <span className="text-xs text-zinc-400">#{index + 1}</span>
                <span>{segment}</span>
              </li>
            ))}
          </ol>

          <div className="mt-6">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
              Try Other Catch-All URLs
            </p>
            <div className="flex flex-wrap gap-2">
              {sampleShopPaths.map((href) => (
                <Link
                  key={href}
                  href={href}
                  className="rounded-lg border border-zinc-300 px-3 py-1.5 font-mono text-xs text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  {href}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
