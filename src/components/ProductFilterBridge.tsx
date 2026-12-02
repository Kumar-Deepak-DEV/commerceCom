"use client";

import { useSearchParams } from "next/navigation";
import ProductFilterClient from "@/components/ProductFilterClient";
import type { Product } from "@/types/product";

interface ProductFilterBridgeProps {
  initialProducts: Product[];
  totalCatalogCount: number;
}

/**
 * Reads URL searchParams in a Suspense-wrapped Client Component so /products remains ISR.
 */
export default function ProductFilterBridge({
  initialProducts,
  totalCatalogCount,
}: ProductFilterBridgeProps) {
  const searchParams = useSearchParams();

  return (
    <ProductFilterClient
      key={searchParams.toString()}
      initialProducts={initialProducts}
      totalCatalogCount={totalCatalogCount}
      initialCategory={searchParams.get("category") ?? ""}
      initialSubCategory={
        searchParams.get("subCategory") ?? searchParams.get("subcategory") ?? ""
      }
      initialSearch={searchParams.get("search") ?? ""}
      initialSort={searchParams.get("sort") ?? ""}
      initialPage={Math.max(
        1,
        Number.parseInt(searchParams.get("page") ?? "1", 10) || 1
      )}
    />
  );
}
