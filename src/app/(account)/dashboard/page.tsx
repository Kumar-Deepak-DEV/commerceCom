import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";

export default async function DashboardPage() {
  await requireUser("/orders");
  redirect("/orders");
}
