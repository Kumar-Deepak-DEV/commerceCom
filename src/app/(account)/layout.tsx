import AccountSidebar from "@/components/account/AccountSidebar";
import { requireUser } from "@/lib/auth-helpers";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("/account");

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10 md:flex-row md:items-start">
      <AccountSidebar userName={user.name} userEmail={user.email} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
