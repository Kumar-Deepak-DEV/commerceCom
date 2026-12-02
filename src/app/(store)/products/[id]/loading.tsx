export default function ProductDetailLoading() {
  return (
    <div aria-busy="true" aria-label="Loading product details" className="space-y-8 animate-pulse">
      <div>
        <div className="h-3 w-48 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-3 h-8 w-72 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-2 h-4 w-56 rounded bg-zinc-200 dark:bg-zinc-800" />
      </div>

      <div className="grid gap-6 rounded-2xl border border-zinc-200 bg-white p-6 lg:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="h-72 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="space-y-4">
          <div className="h-9 w-28 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-16 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-24 w-full rounded bg-zinc-100 dark:bg-zinc-950" />
          <div className="h-10 w-36 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-11 w-44 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    </div>
  );
}
