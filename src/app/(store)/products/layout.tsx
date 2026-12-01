import ProductSidebar from "@/components/ProductSidebar";

/**
 * Shared layout for /products and /products/[id] routes.
 */
export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10 md:flex-row md:items-start">
      <ProductSidebar />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
