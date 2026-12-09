import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BackButton from "@/components/BackButton";
import CollapsibleDetails from "@/components/CollapsibleDetails";
import ProductApiRefresh from "@/components/ProductApiRefresh";
import RelatedProducts from "@/components/RelatedProducts";
import RelatedProductsFallback from "@/components/RelatedProductsFallback";
import ProductPurchasePanel from "@/components/store/ProductPurchasePanel";
import ProductReviewsSection from "@/components/store/ProductReviewsSection";
import { fetchProductById, fetchProducts, getServerTimestamp } from "@/lib/api";

export const revalidate = 60;

/**
 * Pre-generate a selected set of product detail pages at build time (SSG + ISR).
 */
export async function generateStaticParams() {
  try {
    const [featured, electronics] = await Promise.all([
      fetchProducts({ limit: 8 }),
      fetchProducts({ category: "Electronics", limit: 4 }),
    ]);

    const ids = new Set<string>();
    for (const product of [...featured.products, ...electronics.products]) {
      ids.add(product.id);
    }

    return Array.from(ids).map((id) => ({ id }));
  } catch (error) {
    console.warn(
      "Skipping static product param pre-generation during build:",
      error instanceof Error ? error.message : String(error)
    );
    return [];
  }
}

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await fetchProductById(id);

  if (!product) {
    notFound();
  }

  const renderedAt = getServerTimestamp();

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          SSG + ISR (60s) &bull; /products/[id] &bull; ID: {product.id} &bull; Generated at:{" "}
          {renderedAt}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{product.name}</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {product.brand} &bull; {product.category}
          {product.subCategory ? ` / ${product.subCategory}` : ""} &bull; ★{" "}
          {product.rating.toFixed(1)} / 5.0 ({product.reviewCount ?? 0} reviews)
        </p>
      </div>

      <div className="grid gap-6 rounded-2xl border border-zinc-200 bg-white p-6 lg:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900">
        {/* Server-rendered product images */}
        <div className="space-y-3">
          {product.images.map((imageSrc, index) => (
            <div
              key={`${imageSrc}-${index}`}
              className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <Image
                src={imageSrc}
                alt={`${product.name} view ${index + 1}`}
                width={600}
                height={400}
                unoptimized
                className="h-72 w-full object-cover"
              />
            </div>
          ))}
        </div>

        {/* Server-rendered summary + interactive Client Components */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
                ${product.price}
              </p>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  product.stock > 0
                    ? "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    : "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                }`}
              >
                {product.stock > 0 ? `${product.stock} units in stock` : "Out of Stock"}
              </span>
            </div>

            <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              {product.description}
            </p>

            <ProductPurchasePanel
              productId={product.id}
              productName={product.name}
              basePrice={product.price}
              image={product.images[0]}
              totalStock={product.stock}
              variants={product.variants}
            />

            <ProductApiRefresh
              productId={product.id}
              initialPrice={product.price}
              initialStock={product.stock}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <BackButton />
            <Link
              href="/products"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              All Products
            </Link>
          </div>
        </div>
      </div>

      {/* Client Component wrapping Server-rendered content via children */}
      <CollapsibleDetails title="Product Specifications & Overview">
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-mono uppercase text-zinc-500">Product ID</dt>
            <dd className="mt-1 font-mono font-semibold">{product.id}</dd>
          </div>
          <div>
            <dt className="text-xs font-mono uppercase text-zinc-500">Brand</dt>
            <dd className="mt-1 font-semibold">{product.brand}</dd>
          </div>
          <div>
            <dt className="text-xs font-mono uppercase text-zinc-500">Category</dt>
            <dd className="mt-1 font-semibold">
              {product.category}
              {product.subCategory ? ` / ${product.subCategory}` : ""}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-mono uppercase text-zinc-500">Rating</dt>
            <dd className="mt-1 font-semibold">{product.rating.toFixed(1)} / 5.0</dd>
          </div>
          <div>
            <dt className="text-xs font-mono uppercase text-zinc-500">Available Stock</dt>
            <dd className="mt-1 font-semibold">{product.stock} units</dd>
          </div>
          <div>
            <dt className="text-xs font-mono uppercase text-zinc-500">Base Price</dt>
            <dd className="mt-1 font-semibold">${product.price}</dd>
          </div>
        </dl>
      </CollapsibleDetails>

      {/* Verified-buyer Reviews behind Suspense */}
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900" />
        }
      >
        <ProductReviewsSection productId={product.id} />
      </Suspense>

      {/* Independent slower section streamed behind a Suspense boundary */}
      <Suspense fallback={<RelatedProductsFallback />}>
        <RelatedProducts
          category={product.category}
          currentProductId={product.id}
        />
      </Suspense>
    </div>
  );
}
