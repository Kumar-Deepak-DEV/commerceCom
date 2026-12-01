import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function DashboardPage() {
  // Simple login condition to demonstrate server-side redirect behavior.
  const isLoggedIn: boolean = false;

  if (!isLoggedIn) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <Navbar />

      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-3xl font-bold tracking-tight">Customer Dashboard</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Welcome to your account overview.
        </p>
      </main>
    </div>
  );
}
