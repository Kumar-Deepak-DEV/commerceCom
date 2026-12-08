import { z } from "zod";

export const reviewSchema = z.object({
  rating: z
    .number({ error: "Rating must be a number from 1 to 5" })
    .int("Rating must be a whole number")
    .min(1, "Rating must be at least 1 star")
    .max(5, "Rating cannot exceed 5 stars"),
  comment: z
    .string({ error: "Review comment is required" })
    .trim()
    .min(5, "Review comment must be at least 5 characters")
    .max(1500, "Review comment must be 1500 characters or fewer"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
