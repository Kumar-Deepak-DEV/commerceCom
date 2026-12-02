import Image from "next/image";
import Link from "next/link";
import { fetchProducts } from "@/lib/api";

interface RelatedProductsProps {
  category: string;
  currentProductId: string;
}

/**
 * Independent async Server Component wrapped in Suspense.
 */
export default async function RelatedProducts({
  category,
  currentProductId,
}: RelatedProductsProps) {
  await new Promise((resolve) => setTimeout(resolve, 600));

  const data = await fetchProducts({ category, limit: 4 }, 60);
  const related = data.products
    .filter((item) => item.id !== currentProductId)
    .slice(0, 3);

  if (related.length === 0) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Related in {category}</h2>
        <Link
          href={`/products?category=${encodeURIComponent(category)}`}
          className="text-xs font-medium text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          View all in {category}
        </Link>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {related.map((item) => (
          <Link
            key={item.id}
            href={`/products/${item.id}`}
            className="group rounded-xl border border-zinc-200 p-4 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
          >
            <div className="overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-950">
              <Image
                src={item.images[0]}
                alt={item.name}
                width={400}
                height={300}
                unoptimized
                className="h-28 w-full object-cover"
              />
            </div>
            <p className="mt-3 text-sm font-semibold group-hover:underline">
              {item.name}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              ${item.price} &bull; {item.brand}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
