import { readFileSync } from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import OrderModel from "../src/models/Order";
import ProductModel from "../src/models/Product";
import RevenueEntryModel from "../src/models/RevenueEntry";
import UserModel from "../src/models/User";

// Load .env.local if invoked directly via tsx
function loadEnvLocal() {
  try {
    const envPath = path.join(process.cwd(), ".env.local");
    const content = readFileSync(envPath, "utf-8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIndex = trimmed.indexOf("=");
      if (eqIndex <= 0) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      const val = trimmed.slice(eqIndex + 1).trim();
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  } catch {
    // ignore if .env.local not present
  }
}

interface RawProductEntry {
  id: number;
  name: string;
  slug?: string;
  description?: string;
  price?: number | boolean;
  stock?: number;
  category?: string;
  subcategory?: string;
  brand?: string;
  image?: string;
  rating?: number;
  reviewCount?: number;
  isActive?: boolean;
}

const variantColors = [
  { name: "Midnight Black", hex: "#18181b" },
  { name: "Silver Mist", hex: "#a1a1aa" },
  { name: "Ocean Blue", hex: "#1e3a8a" },
];

async function seed() {
  loadEnvLocal();

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is required to run the seed script.");
  }

  await mongoose.connect(uri, { bufferCommands: false });
  console.log("Connected to MongoDB:", uri);

  // 1. Seed products from backend/product.json if collection is empty
  const existingProductCount = await ProductModel.countDocuments();
  if (existingProductCount === 0) {
    const jsonPath = path.join(process.cwd(), "backend", "product.json");
    const rawProducts = JSON.parse(readFileSync(jsonPath, "utf-8")) as RawProductEntry[];

    const docs = rawProducts.map((item) => {
      const numericId = Number(item.id) || 0;
      const basePrice =
        typeof item.price === "number" ? item.price : 29 + (numericId % 20) * 15;
      const totalStock = Number(item.stock) || 0;
      const firstColor = variantColors[numericId % variantColors.length];
      const secondColor = variantColors[(numericId + 1) % variantColors.length];
      const firstStock = Math.max(0, Math.ceil(totalStock * 0.6));
      const secondStock = Math.max(0, totalStock - firstStock);

      return {
        name: item.name,
        slug: item.slug,
        description: item.description ?? "",
        price: basePrice,
        stock: totalStock,
        category: item.category || "General",
        subCategory: item.subcategory || "",
        brand: item.brand || "CommerceCom",
        images: item.image ? [item.image] : ["/images/smartphone.svg"],
        variants: [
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
        ],
        rating: Number(item.rating) || 4.5,
        numReviews: Number(item.reviewCount) || 0,
        isActive: item.isActive !== false,
      };
    });

    await ProductModel.insertMany(docs, { ordered: false });
    console.log(`Seeded ${docs.length} products from backend/product.json.`);
  } else {
    console.log(`Products collection already has ${existingProductCount} documents; skipping bulk product insert.`);
  }

  // 2. Seed Admin & Customer users idempotently
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@commercecom.local").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@12345";
  const userEmail = (process.env.SEED_USER_EMAIL || "user@commercecom.local").toLowerCase();
  const userPassword = process.env.SEED_USER_PASSWORD || "User@12345";

  let adminUser = await UserModel.findOne({ email: adminEmail });
  if (!adminUser) {
    adminUser = await UserModel.create({
      name: "Store Admin",
      email: adminEmail,
      password: await bcrypt.hash(adminPassword, 10),
      role: "ADMIN",
      image: "",
    });
    console.log(`Created seeded admin user: ${adminEmail}`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  let demoUser = await UserModel.findOne({ email: userEmail });
  if (!demoUser) {
    demoUser = await UserModel.create({
      name: "Demo Customer",
      email: userEmail,
      password: await bcrypt.hash(userPassword, 10),
      role: "USER",
      image: "",
    });
    console.log(`Created seeded customer user: ${userEmail}`);
  } else {
    console.log(`Customer user already exists: ${userEmail}`);
  }

  // 3. Seed a sample delivered order + revenue entry if orders collection is empty
  const existingOrderCount = await OrderModel.countDocuments();
  if (existingOrderCount === 0) {
    const sampleProduct = await ProductModel.findOne({ isActive: true, stock: { $gte: 1 } });
    if (sampleProduct) {
      const now = new Date();
      const subtotal = sampleProduct.price;
      const shippingFee = subtotal >= 100 ? 0 : 10;
      const total = subtotal + shippingFee;

      const order = await OrderModel.create({
        orderNumber: "ORD-100001",
        user: demoUser._id,
        items: [
          {
            product: sampleProduct._id,
            name: sampleProduct.name,
            image: sampleProduct.images?.[0] || "/images/smartphone.svg",
            price: sampleProduct.price,
            variant: sampleProduct.variants?.[0]?.label || "Standard",
            quantity: 1,
          },
        ],
        shippingAddress: {
          fullName: demoUser.name,
          phone: "9876543210",
          addressLine: "221B Market Street",
          city: "Bengaluru",
          state: "Karnataka",
          pincode: "560001",
        },
        subtotal,
        shippingFee,
        total,
        paymentMethod: "COD",
        status: "DELIVERED",
        deliveredAt: now,
        statusHistory: [
          {
            status: "PENDING",
            changedBy: demoUser._id,
            role: "USER",
            note: "Order placed (Cash on Delivery)",
            changedAt: new Date(now.getTime() - 3 * 3600 * 1000),
          },
          {
            status: "CONFIRMED",
            changedBy: adminUser._id,
            role: "ADMIN",
            note: "Confirmed by admin",
            changedAt: new Date(now.getTime() - 2 * 3600 * 1000),
          },
          {
            status: "SHIPPED",
            changedBy: adminUser._id,
            role: "ADMIN",
            note: "Dispatched via courier",
            changedAt: new Date(now.getTime() - 1 * 3600 * 1000),
          },
          {
            status: "DELIVERED",
            changedBy: adminUser._id,
            role: "ADMIN",
            note: "Delivered to customer",
            changedAt: now,
          },
        ],
      });

      await RevenueEntryModel.create({
        order: order._id,
        type: "SALE",
        amount: total,
        createdAt: now,
      });

      console.log(`Seeded sample delivered order ${order.orderNumber} and SALE revenue entry.`);
    }
  } else {
    console.log(`Orders collection already has ${existingOrderCount} documents.`);
  }

  await mongoose.disconnect();
  console.log("Seed completed.");
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
