import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";

/**
 * Guests-only layout: logged-in users are redirected away from /login and /register.
 */
export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.role === "ADMIN" ? "/admin" : "/");
  }

  return <div className="mx-auto max-w-md px-6 py-12">{children}</div>;
}
