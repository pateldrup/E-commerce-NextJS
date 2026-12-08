import { z } from "zod";

// Shipping address schema for Cash on Delivery checkout (client RHF + server action).
export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  addressLine: z
    .string()
    .trim()
    .min(5, "Address line must be at least 5 characters")
    .max(250),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
