export default function ProductsLoading() {
  return (
    <div aria-busy="true" aria-label="Loading products" className="space-y-8 animate-pulse">
      <div>
        <div className="h-3 w-44 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-3 h-8 w-64 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-2 h-4 w-96 max-w-full rounded bg-zinc-200 dark:bg-zinc-800" />
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="h-5 w-48 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-12 rounded-lg bg-zinc-100 dark:bg-zinc-950"
            />
          ))}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="h-48 bg-zinc-200 dark:bg-zinc-800" />
            <div className="space-y-3 p-5">
              <div className="h-3 w-28 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-5 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-4 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
