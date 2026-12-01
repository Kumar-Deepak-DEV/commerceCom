import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import BackButton from "@/components/BackButton";
import CollapsibleDetails from "@/components/CollapsibleDetails";
import QuantitySelector from "@/components/QuantitySelector";
import VariantSelector from "@/components/VariantSelector";
import { getProductById } from "@/data/products";

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getProductById(id);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Dynamic Route: /products/[id] &bull; ID: {product.id}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{product.name}</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {product.brand} &bull; {product.category} &bull; ★{" "}
          {product.rating.toFixed(1)} / 5.0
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
                className="h-56 w-full object-cover"
              />
            </div>
          ))}
        </div>

        {/* Server-rendered summary + isolated Client Components */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
                ${product.price}
              </p>
              <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {product.stock} units in stock
              </span>
            </div>

            <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              {product.description}
            </p>

            <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <VariantSelector
                variants={product.variants}
                basePrice={product.price}
              />
            </div>

            <div className="pt-2">
              <QuantitySelector maxStock={product.stock} />
            </div>

            <div className="pt-2">
              <AddToCartButton
                productId={product.id}
                productName={product.name}
                price={product.price}
                stock={product.stock}
              />
            </div>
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
            <dd className="mt-1 font-semibold">{product.category}</dd>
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
    </div>
  );
}
