import { redirect } from "next/navigation";

export default function DashboardPage() {
  // Simple login condition to demonstrate server-side redirect behavior.
  const isLoggedIn: boolean = false;

  if (!isLoggedIn) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Customer Dashboard</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Welcome to your account overview.
      </p>
    </div>
  );
}
