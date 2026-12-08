import { z } from "zod";

export const shippingAddressSchema = z.object({
  fullName: z
    .string({ error: "Full name is required" })
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name must be 80 characters or fewer"),
  phone: z
    .string({ error: "Phone number is required" })
    .trim()
    .regex(/^[0-9+\-\s()]{7,15}$/, "Please enter a valid phone number"),
  addressLine: z
    .string({ error: "Street address is required" })
    .trim()
    .min(5, "Address must be at least 5 characters")
    .max(200, "Address must be 200 characters or fewer"),
  city: z
    .string({ error: "City is required" })
    .trim()
    .min(2, "City is required")
    .max(80, "City must be 80 characters or fewer"),
  state: z
    .string({ error: "State is required" })
    .trim()
    .min(2, "State is required")
    .max(80, "State must be 80 characters or fewer"),
  pincode: z
    .string({ error: "Pincode / Postal code is required" })
    .trim()
    .regex(/^[A-Za-z0-9\-\s]{4,12}$/, "Please enter a valid pincode / postal code"),
});

export type ShippingAddressValues = z.infer<typeof shippingAddressSchema>;
