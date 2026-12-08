"use client";

import { AlertCircle, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import {
  addReviewAction,
  deleteReviewAction,
  updateReviewAction,
} from "@/actions/review.actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { notifyActionResult } from "@/lib/toast-action";
import { reviewSchema } from "@/lib/validations/review.schema";
import type { ReviewDTO } from "@/types";

export function ReviewForm({
  productId,
  isLoggedIn,
  isVerifiedBuyer,
  existingReview,
}: {
  productId: string;
  isLoggedIn: boolean;
  isVerifiedBuyer: boolean;
  existingReview: ReviewDTO | null;
}) {
  const [rating, setRating] = useState<number>(existingReview?.rating ?? 5);
  const [comment, setComment] = useState<string>(existingReview?.comment ?? "");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isPending, startTransition] = useTransition();

  if (!isLoggedIn) {
    return (
      <Card className="bg-muted/40">
        <CardContent className="pt-5 text-sm text-muted-foreground">
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(`/products/${productId}`)}`}
            className="font-semibold text-primary underline underline-offset-4"
          >
            Sign in
          </Link>{" "}
          to leave a verified review after receiving this product.
        </CardContent>
      </Card>
    );
  }

  if (!isVerifiedBuyer && !existingReview) {
    return (
      <Card className="bg-muted/40">
        <CardContent className="pt-5 text-sm text-muted-foreground">
          Only customers with a delivered order containing this product can write a review.
        </CardContent>
      </Card>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setFieldErrors({});

    const parsed = reviewSchema.safeParse({ rating: Number(rating), comment });
    if (!parsed.success) {
      const errs: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "_form");
        errs[key] = [...(errs[key] ?? []), issue.message];
      }
      setFieldErrors(errs);
      return;
    }

    startTransition(async () => {
      const res = notifyActionResult(
        existingReview
          ? await updateReviewAction(existingReview.id, parsed.data)
          : await addReviewAction(productId, parsed.data)
      );

      if (!res.success) {
        setMessage({ type: "error", text: res.message });
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        return;
      }

      setMessage({ type: "success", text: res.message });
    });
  }

  function handleDelete() {
    if (!existingReview) return;
    setMessage(null);
    startTransition(async () => {
      const res = notifyActionResult(await deleteReviewAction(existingReview.id));
      if (!res.success) {
        setMessage({ type: "error", text: res.message });
        return;
      }
      setRating(5);
      setComment("");
      setMessage({ type: "success", text: res.message });
    });
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-base">
          {existingReview ? "Edit Your Review" : "Write a Verified Review"}
        </CardTitle>
        {existingReview && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isPending}
            onClick={handleDelete}
            className="gap-1.5 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete</span>
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {message && (
            <div
              role={message.type === "error" ? "alert" : "status"}
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${
                message.type === "error"
                  ? "border-destructive/40 bg-destructive/10 text-destructive"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
              }`}
            >
              {message.type === "error" && (
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="review-rating">Rating</Label>
            <Select
              value={String(rating)}
              onValueChange={(val) => setRating(Number(val))}
            >
              <SelectTrigger
                id="review-rating"
                aria-describedby={fieldErrors.rating ? "review-rating-error" : undefined}
                className="w-44"
              >
                <SelectValue placeholder="Select rating" />
              </SelectTrigger>
              <SelectContent>
                {[5, 4, 3, 2, 1].map((val) => (
                  <SelectItem key={val} value={String(val)}>
                    {val} {val === 1 ? "Star" : "Stars"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldErrors.rating?.[0] && (
              <p id="review-rating-error" role="alert" className="text-xs text-destructive">
                {fieldErrors.rating[0]}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="review-comment">Your review</Label>
            <Textarea
              id="review-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              aria-invalid={Boolean(fieldErrors.comment)}
              aria-describedby={fieldErrors.comment ? "review-comment-error" : undefined}
              placeholder="Share how the product performed..."
            />
            {fieldErrors.comment?.[0] && (
              <p id="review-comment-error" role="alert" className="text-xs text-destructive">
                {fieldErrors.comment[0]}
              </p>
            )}
          </div>

          <Button type="submit" disabled={isPending} className="gap-2">
            {isPending && <Spinner size="sm" className="text-primary-foreground" />}
            <span>
              {isPending
                ? "Saving..."
                : existingReview
                ? "Update Review"
                : "Submit Review"}
            </span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
