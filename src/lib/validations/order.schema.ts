import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";

export const orderTransitionSchema = z.object({
  targetStatus: z.enum(ORDER_STATUSES, {
    error: "Please select a valid target order status",
  }),
  note: z
    .string()
    .trim()
    .max(500, "Reason or note must be 500 characters or fewer")
    .optional()
    .default(""),
});

export type OrderTransitionInput = z.infer<typeof orderTransitionSchema>;
