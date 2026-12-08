"use server";

import { revalidatePath } from "next/cache";
import {
  actionError,
  actionSuccess,
  zodErrorsToFieldErrors,
  type ActionResult,
} from "@/lib/action-result";
import { requireUserSession } from "@/lib/auth-helpers";
import {
  addReview,
  deleteReview,
  updateReview,
} from "@/lib/services/review.service";
import { reviewSchema, type ReviewInput } from "@/lib/validations/review.schema";
import type { ReviewDTO } from "@/types";

export async function addReviewAction(
  productId: string,
  input: ReviewInput
): Promise<ActionResult<ReviewDTO>> {
  const authRes = await requireUserSession();
  if (!authRes.ok) {
    return actionError(authRes.message);
  }

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return actionError(
      "Please check your rating and comment.",
      zodErrorsToFieldErrors(parsed.error)
    );
  }

  try {
    const res = await addReview(authRes.user.id, productId, parsed.data);
    if (!res.ok) {
      return actionError(res.message);
    }
    revalidatePath(`/products/${res.productId}`);
    revalidatePath("/products");
    return actionSuccess("Review published.", res.review);
  } catch {
    return actionError("Unable to submit review right now.");
  }
}

export async function updateReviewAction(
  reviewId: string,
  input: ReviewInput
): Promise<ActionResult<ReviewDTO>> {
  const authRes = await requireUserSession();
  if (!authRes.ok) {
    return actionError(authRes.message);
  }

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return actionError(
      "Please check your rating and comment.",
      zodErrorsToFieldErrors(parsed.error)
    );
  }

  try {
    const res = await updateReview(authRes.user.id, reviewId, parsed.data);
    if (!res.ok) {
      return actionError(res.message);
    }
    revalidatePath(`/products/${res.productId}`);
    revalidatePath("/products");
    return actionSuccess("Review updated.", res.review);
  } catch {
    return actionError("Unable to update review right now.");
  }
}

export async function deleteReviewAction(reviewId: string): Promise<ActionResult> {
  const authRes = await requireUserSession();
  if (!authRes.ok) {
    return actionError(authRes.message);
  }

  try {
    const res = await deleteReview(
      authRes.user.id,
      reviewId,
      authRes.user.role === "ADMIN"
    );
    if (!res.ok) {
      return actionError(res.message);
    }
    revalidatePath(`/products/${res.productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");
    return actionSuccess("Review deleted.");
  } catch {
    return actionError("Unable to delete review right now.");
  }
}
