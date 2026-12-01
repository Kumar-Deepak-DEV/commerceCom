import Link from "next/link";
import Navbar from "@/components/Navbar";
import ContactForm from "@/components/ContactForm";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <Navbar />

      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Route Group: (support) &bull; URL: /contact
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Contact Customer Support</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Need help with an order, shipping, or returns? Submit the simulated support form
          below to trigger programmatic navigation back to the home page.
        </p>

        <div className="mt-8">
          <ContactForm />
        </div>

        <div className="mt-8 rounded-xl border border-zinc-200 bg-white p-5 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          <p className="font-medium text-zinc-900 dark:text-zinc-100">Support Hours</p>
          <p className="mt-1">Monday &ndash; Friday, 9:00 AM &ndash; 6:00 PM</p>
          <p className="mt-3">
            Read our{" "}
            <Link href="/terms" className="font-medium text-zinc-900 underline dark:text-zinc-100">
              Terms and Conditions
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
