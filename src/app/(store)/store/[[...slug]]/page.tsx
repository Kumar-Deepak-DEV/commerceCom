import Link from "next/link";
import Navbar from "@/components/Navbar";

const sampleStorePaths = [
  "/store",
  "/store/electronics",
  "/store/electronics/mobile",
];

export default async function StoreOptionalCatchAllPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const hasSegments = Boolean(slug && slug.length > 0);

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <Navbar />

      <main className="mx-auto max-w-4xl px-6 py-10">
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Optional Catch-All Route: /store/[[...slug]]
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Storefront</h1>

        <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm font-medium">
            Additional path segments provided:{" "}
            <span className="font-mono font-bold">
              {hasSegments ? "Yes" : "No (Base /store route)"}
            </span>
          </p>

          {hasSegments && slug ? (
            <div className="mt-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Matched segments ({slug.length}):{" "}
                <code className="font-mono">/store/{slug.join("/")}</code>
              </p>
              <ul className="mt-3 space-y-2">
                {slug.map((segment, index) => (
                  <li
                    key={`${segment}-${index}`}
                    className="rounded-lg bg-zinc-50 px-4 py-2 font-mono text-sm dark:bg-zinc-950"
                  >
                    Segment {index + 1}: {segment}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
              You are viewing the root store directory with no category segments selected.
            </p>
          )}

          <div className="mt-6">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
              Test Base &amp; Nested Store URLs
            </p>
            <div className="flex flex-wrap gap-2">
              {sampleStorePaths.map((href) => (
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
