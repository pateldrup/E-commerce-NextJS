import { z } from "zod";

// Shared product validation schema used by React Hook Form and server mutations.
export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters").max(120),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000),
  price: z.number({ message: "Price must be a valid number" }).min(1, "Price must be at least 1"),
  stock: z
    .number({ message: "Stock must be a valid number" })
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative"),
  category: z.string().trim().min(2, "Category is required").max(50),
  subCategory: z.string().trim().min(2, "Subcategory is required").max(50),
  brand: z.string().trim().min(1, "Brand is required").max(60),
  images: z
    .array(z.string().trim().min(1, "Image URL cannot be empty"))
    .min(1, "At least one image URL is required"),
  variants: z.array(z.string().trim().min(1, "Variant cannot be empty")),
  isActive: z.boolean(),
});

export type ProductInput = z.infer<typeof productSchema>;
