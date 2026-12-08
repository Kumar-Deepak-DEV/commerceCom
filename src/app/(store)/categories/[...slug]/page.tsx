import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import WishlistButton from "@/components/store/WishlistButton";
import { getCachedProducts } from "@/lib/services/product.service";

export const revalidate = 60;

export function generateStaticParams() {
  return [
    { slug: ["electronics"] },
    { slug: ["electronics", "mobile"] },
    { slug: ["kitchen"] },
  ];
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const rawCategory = decodeURIComponent(slug[0] || "");
  const rawSubCategory = slug[1] ? decodeURIComponent(slug[1]) : undefined;

  if (!rawCategory) {
    notFound();
  }

  const data = await getCachedProducts({
    category: rawCategory,
    subCategory: rawSubCategory,
    limit: 36,
  });

  const displayCategory =
    data.products[0]?.category ||
    rawCategory.charAt(0).toUpperCase() + rawCategory.slice(1);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-6 py-10">
      <div>
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex flex-wrap items-center gap-2 text-sm text-zinc-500"
        >
          <Link href="/categories" className="hover:underline">
            Categories
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${encodeURIComponent(rawCategory.toLowerCase())}`}
            className={
              rawSubCategory
                ? "hover:underline"
                : "font-medium text-zinc-900 dark:text-zinc-100"
            }
          >
            {displayCategory}
          </Link>
          {rawSubCategory && (
            <>
              <span>/</span>
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {rawSubCategory}
              </span>
            </>
          )}
        </nav>

        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Category Route (ISR 60s): /categories/{slug.join("/")}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          {displayCategory}
          {rawSubCategory ? ` — ${rawSubCategory}` : ""}
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Showing {data.products.length} of {data.pagination.total} products in this
          category.
        </p>
      </div>

      {data.products.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          <p>No products found in this category.</p>
          <Link
            href="/products"
            className="mt-3 inline-block font-medium text-zinc-900 underline dark:text-zinc-100"
          >
            Browse all products &rarr;
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.products.map((product) => (
            <div
              key={product.id}
              className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
            >
              <Link
                href={`/products/${product.id}`}
                className="block bg-zinc-100 p-4 dark:bg-zinc-950"
              >
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  width={500}
                  height={350}
                  unoptimized
                  className="h-44 w-full rounded-lg object-cover"
                />
              </Link>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>{product.brand}</span>
                    <span>{product.subCategory || product.category}</span>
                  </div>
                  <Link
                    href={`/products/${product.id}`}
                    className="mt-1 block text-base font-semibold hover:underline"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-1.5 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
                    {product.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                  <div>
                    <span className="text-base font-bold">${product.price}</span>
                    <span className="ml-2 text-xs text-zinc-500">
                      ★ {product.rating.toFixed(1)}
                    </span>
                  </div>
                  <WishlistButton productId={product.id} compact />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
