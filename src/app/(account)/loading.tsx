export default function AccountLoading() {
  return (
    <div aria-busy="true" className="space-y-6 animate-pulse">
      <div className="h-8 w-56 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-44 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-32 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
    </div>
  );
}
