import mongoose, { type Model, Schema, type Types } from "mongoose";

export type RevenueType = "SALE" | "REFUND";

export interface IRevenueEntry {
  order: Types.ObjectId;
  type: RevenueType;
  amount: number;
  createdAt: Date;
}

const RevenueEntrySchema = new Schema<IRevenueEntry>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    type: {
      type: String,
      enum: ["SALE", "REFUND"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
  }
);

const RevenueEntryModel: Model<IRevenueEntry> =
  (mongoose.models.RevenueEntry as Model<IRevenueEntry> | undefined) ||
  mongoose.model<IRevenueEntry>("RevenueEntry", RevenueEntrySchema);

export default RevenueEntryModel;
