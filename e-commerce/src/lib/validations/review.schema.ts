import { z } from "zod";

// Verified-purchase product review schema (rating 1-5 and comment).
export const reviewSchema = z.object({
  rating: z
    .number({ message: "Please select a rating" })
    .int("Rating must be a whole number")
    .min(1, "Minimum rating is 1")
    .max(5, "Maximum rating is 5"),
  comment: z
    .string()
    .trim()
    .min(5, "Review comment must be at least 5 characters")
    .max(1000, "Review comment cannot exceed 1000 characters"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
