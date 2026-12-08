import { MessageSquare } from "lucide-react";
import { connection } from "next/server";
import { Suspense } from "react";
import { DeleteReviewButton } from "@/components/admin/DeleteReviewButton";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { RatingStars } from "@/components/ui/rating-stars";
import { Skeleton } from "@/components/ui/skeleton";
import { connectToDatabase } from "@/lib/mongodb";
import { Review } from "@/models/Review";

async function AdminReviewsList() {
  await connection();
  await connectToDatabase();
  const reviews = await Review.find({})
    .populate("user", "name email")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .limit(40)
    .lean();

  if (reviews.length === 0) {
    return (
      <EmptyState
        icon={<MessageSquare className="h-6 w-6 text-primary" aria-hidden="true" />}
        title="No reviews submitted yet"
        description="Verified customer reviews will appear here for moderation."
      />
    );
  }

  return (
    <ul className="space-y-3">
      {reviews.map((r) => {
        const user = r.user as { name?: string; email?: string } | null;
        const product = r.product as { name?: string } | null;
        return (
          <li key={String(r._id)}>
            <Card>
              <CardContent className="flex flex-col justify-between gap-4 pt-5 sm:flex-row sm:items-center">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-semibold text-foreground">
                      {product?.name ?? "Product"}
                    </span>
                    <RatingStars rating={r.rating} />
                  </div>
                  <p className="text-sm text-foreground/90">{r.comment}</p>
                  <p className="text-xs text-muted-foreground">
                    By {user?.name ?? "User"} ({user?.email ?? ""}) &bull;{" "}
                    {new Date(r.createdAt).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <DeleteReviewButton reviewId={String(r._id)} />
              </CardContent>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

export default function AdminReviewsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Reviews Moderation
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Inspect verified customer reviews and remove inappropriate entries.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-56 w-full" />}>
        <AdminReviewsList />
      </Suspense>
    </div>
  );
}
