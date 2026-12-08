import { z } from "zod";
import { ORDER_STATUSES, transitionRequiresReason } from "@/lib/order-status";

// Order status transition schema; enforces a non-empty reason for cancel/reject/return.
export const orderActionSchema = z
  .object({
    orderId: z.string().trim().min(1, "Order ID is required"),
    toStatus: z.enum(ORDER_STATUSES),
    reason: z.string().trim().max(500, "Reason cannot exceed 500 characters").optional(),
  })
  .superRefine((data, ctx) => {
    if (transitionRequiresReason(data.toStatus)) {
      const cleaned = (data.reason ?? "").trim();
      if (cleaned.length < 3) {
        ctx.addIssue({
          code: "custom",
          path: ["reason"],
          message: "Please provide a short reason (at least 3 characters).",
        });
      }
    }
  });

export type OrderActionInput = z.infer<typeof orderActionSchema>;
