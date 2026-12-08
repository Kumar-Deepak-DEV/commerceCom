import WishlistPageClient from "@/components/account/WishlistPageClient";
import { requireUser } from "@/lib/auth-helpers";

export default async function WishlistPage() {
  await requireUser("/wishlist");
  return <WishlistPageClient />;
}
