import mongoose, { type Model, Schema } from "mongoose";

export interface IProductVariant {
  id: string;
  label: string;
  color: string;
  priceDelta: number;
  stock: number;
}

export interface IProduct {
  name: string;
  slug?: string;
  description?: string;
  price: number;
  stock: number;
  category?: string;
  subCategory?: string;
  brand?: string;
  rating?: number;
  numReviews?: number;
  images?: string[];
  variants?: IProductVariant[];
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true },
    priceDelta: { type: Number, default: 0 },
    stock: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    slug: {
      type: String,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price must be at least 0"],
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "Stock cannot be negative"],
    },
    category: {
      type: String,
      trim: true,
      default: "General",
    },
    subCategory: {
      type: String,
      trim: true,
      default: "",
    },
    brand: {
      type: String,
      trim: true,
      default: "CommerceCom",
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    images: {
      type: [String],
      default: ["/images/smartphone.svg"],
    },
    variants: {
      type: [ProductVariantSchema],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

ProductSchema.index({ category: 1, subCategory: 1 });
ProductSchema.index({ brand: 1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ isActive: 1, createdAt: -1 });

const ProductModel: Model<IProduct> =
  (mongoose.models.Product as Model<IProduct> | undefined) ||
  mongoose.model<IProduct>("Product", ProductSchema);

export default ProductModel;
