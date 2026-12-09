import { readFileSync } from "node:fs";
import express from "express";

const rawProducts = JSON.parse(
  readFileSync(new URL("./product.json", import.meta.url), "utf-8")
);

const app = express();
const PORT = Number(process.env.PORT) || 4000;

const variantColors = [
  { name: "Midnight Black", hex: "#18181b" },
  { name: "Silver Mist", hex: "#a1a1aa" },
  { name: "Ocean Blue", hex: "#1e3a8a" },
];

/**
 * Normalize raw dataset entries into the Product & ProductVariant schema.
 */
function normalizeProduct(item) {
  const numericId = Number(item.id) || 0;
  const basePrice =
    typeof item.price === "number" ? item.price : 29 + (numericId % 20) * 15;
  const totalStock = Number(item.stock) || 0;
  const firstColor = variantColors[numericId % variantColors.length];
  const secondColor = variantColors[(numericId + 1) % variantColors.length];

  const firstStock = Math.max(0, Math.ceil(totalStock * 0.6));
  const secondStock = Math.max(0, totalStock - firstStock);

  const variants = [
    {
      id: `${item.id}-std`,
      label: `Standard — ${firstColor.name}`,
      color: firstColor.hex,
      priceDelta: 0,
      stock: firstStock,
    },
    {
      id: `${item.id}-plus`,
      label: `Plus Edition — ${secondColor.name}`,
      color: secondColor.hex,
      priceDelta: 25,
      stock: secondStock,
    },
  ];

  return {
    id: String(item.id),
    slug: item.slug,
    name: item.name,
    description: item.description,
    price: basePrice,
    brand: item.brand,
    category: item.category,
    subCategory: item.subcategory,
    rating: Number(item.rating) || 0,
    reviewCount: Number(item.reviewCount) || 0,
    images: item.image ? [item.image] : ["/images/smartphone.svg"],
    stock: totalStock,
    variants,
  };
}

const catalog = rawProducts.map(normalizeProduct);

// 1. Product listing endpoint with category, subCategory, search, sort, and pagination
app.get("/products", (req, res) => {
  const category =
    typeof req.query.category === "string"
      ? req.query.category.trim().toLowerCase()
      : "";
  const rawSubCategory = req.query.subCategory ?? req.query.subcategory;
  const subCategory =
    typeof rawSubCategory === "string" ? rawSubCategory.trim().toLowerCase() : "";
  const search =
    typeof req.query.search === "string"
      ? req.query.search.trim().toLowerCase()
      : "";
  const sort = typeof req.query.sort === "string" ? req.query.sort.trim() : "";

  const parsedPage = Number.parseInt(String(req.query.page ?? "1"), 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const parsedLimit = Number.parseInt(String(req.query.limit ?? "12"), 10);
  const limit =
    Number.isFinite(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, 100)
      : 12;

  let filtered = catalog;

  if (category) {
    filtered = filtered.filter(
      (product) => (product.category || "").toLowerCase() === category
    );
  }

  if (subCategory) {
    filtered = filtered.filter(
      (product) => (product.subCategory || "").toLowerCase() === subCategory
    );
  }

  if (search) {
    filtered = filtered.filter((product) =>
      [
        product.id,
        product.name,
        product.description,
        product.brand,
        product.category,
        product.subCategory,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search)
    );
  }

  if (sort === "price-asc") {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (sort === "price-desc") {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  } else if (sort === "rating") {
    filtered = [...filtered].sort((a, b) => b.rating - a.rating);
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const startIndex = (page - 1) * limit;
  const paginatedProducts = filtered.slice(startIndex, startIndex + limit);

  res.json({
    products: paginatedProducts,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
});

// 2. Product detail endpoint
app.get("/products/:id", (req, res) => {
  const { id } = req.params;
  const normalizedId = id.trim().toLowerCase();

  const product = catalog.find(
    (item) =>
      item.id.toLowerCase() === normalizedId ||
      (item.slug && item.slug.toLowerCase() === normalizedId)
  );

  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }

  return res.json(product);
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(
      `Express API running at http://127.0.0.1:${PORT} (${catalog.length} products)`
    );
  });
}

export default app;
