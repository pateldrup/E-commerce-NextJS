import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import type { ReviewInput } from "@/lib/validations/review.schema";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Review } from "@/models/Review";
import type { ReviewDTO } from "@/types";

interface PopulatedReview {
  _id: unknown;
  product: unknown;
  user: { _id: unknown; name?: string; image?: string } | unknown;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

function serializeReview(doc: PopulatedReview): ReviewDTO {
  const userObj =
    typeof doc.user === "object" && doc.user !== null && "_id" in doc.user
      ? (doc.user as { _id: unknown; name?: string; image?: string })
      : null;

  return {
    id: String(doc._id),
    productId: String(doc.product),
    userId: userObj ? String(userObj._id) : String(doc.user),
    userName: userObj?.name ?? "Verified Buyer",
    userImage: userObj?.image,
    rating: Number(doc.rating),
    comment: String(doc.comment),
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

export async function getReviewsByProduct(productId: string): Promise<ReviewDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return [];
  }
  await connectToDatabase();
  const docs = await Review.find({ product: new mongoose.Types.ObjectId(productId) })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((d) => serializeReview(d as unknown as PopulatedReview));
}

export async function recalculateProductRating(productId: string): Promise<void> {
  const oid = new mongoose.Types.ObjectId(productId);
  const stats = await Review.aggregate<{ avgRating: number; count: number }>([
    { $match: { product: oid } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length === 0) {
    await Product.findByIdAndUpdate(oid, { $set: { rating: 0, numReviews: 0 } });
    return;
  }

  const rounded = Math.round(stats[0].avgRating * 10) / 10;
  await Product.findByIdAndUpdate(oid, {
    $set: { rating: rounded, numReviews: stats[0].count },
  });
}

export async function getReviewEligibility(userId: string, productId: string): Promise<{
  isVerifiedBuyer: boolean;
  existingReview: ReviewDTO | null;
}> {
  if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(productId)) {
    return { isVerifiedBuyer: false, existingReview: null };
  }
  await connectToDatabase();

  const [deliveredOrder, existingDoc] = await Promise.all([
    Order.exists({
      user: new mongoose.Types.ObjectId(userId),
      status: "DELIVERED",
      "items.product": new mongoose.Types.ObjectId(productId),
    }),
    Review.findOne({
      user: new mongoose.Types.ObjectId(userId),
      product: new mongoose.Types.ObjectId(productId),
    })
      .populate("user", "name image")
      .lean(),
  ]);

  return {
    isVerifiedBuyer: Boolean(deliveredOrder),
    existingReview: existingDoc ? serializeReview(existingDoc as unknown as PopulatedReview) : null,
  };
}

export type ReviewServiceResult =
  | { ok: true; review: ReviewDTO; productId: string }
  | { ok: false; status: 400 | 403 | 404 | 409; message: string };

export async function addReview(
  userId: string,
  productId: string,
  input: ReviewInput
): Promise<ReviewServiceResult> {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return { ok: false, status: 404, message: "Product not found." };
  }
  await connectToDatabase();

  const product = await Product.findOne({ _id: productId, isActive: true }).lean();
  if (!product) {
    return { ok: false, status: 404, message: "Product not found." };
  }

  const delivered = await Order.exists({
    user: new mongoose.Types.ObjectId(userId),
    status: "DELIVERED",
    "items.product": new mongoose.Types.ObjectId(productId),
  });

  if (!delivered) {
    return {
      ok: false,
      status: 403,
      message: "Only customers who have received this product can write a review.",
    };
  }

  const existing = await Review.exists({
    product: new mongoose.Types.ObjectId(productId),
    user: new mongoose.Types.ObjectId(userId),
  });
  if (existing) {
    return {
      ok: false,
      status: 409,
      message: "You have already reviewed this product. You can edit your existing review.",
    };
  }

  const created = await Review.create({
    product: new mongoose.Types.ObjectId(productId),
    user: new mongoose.Types.ObjectId(userId),
    rating: input.rating,
    comment: input.comment.trim(),
  });

  await recalculateProductRating(productId);

  const populated = await Review.findById(created._id).populate("user", "name image").lean();
  return {
    ok: true,
    productId,
    review: serializeReview(populated as unknown as PopulatedReview),
  };
}

export async function updateReview(
  userId: string,
  reviewId: string,
  input: ReviewInput
): Promise<ReviewServiceResult> {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return { ok: false, status: 404, message: "Review not found." };
  }
  await connectToDatabase();

  const review = await Review.findById(reviewId);
  if (!review) {
    return { ok: false, status: 404, message: "Review not found." };
  }
  if (review.user.toString() !== userId) {
    return { ok: false, status: 403, message: "You can only edit your own review." };
  }

  review.rating = input.rating;
  review.comment = input.comment.trim();
  await review.save();

  const productId = review.product.toString();
  await recalculateProductRating(productId);

  const populated = await Review.findById(review._id).populate("user", "name image").lean();
  return {
    ok: true,
    productId,
    review: serializeReview(populated as unknown as PopulatedReview),
  };
}

export async function deleteReview(
  actorId: string,
  reviewId: string,
  isAdmin = false
): Promise<{ ok: true; productId: string } | { ok: false; status: 403 | 404; message: string }> {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return { ok: false, status: 404, message: "Review not found." };
  }
  await connectToDatabase();

  const review = await Review.findById(reviewId);
  if (!review) {
    return { ok: false, status: 404, message: "Review not found." };
  }
  if (!isAdmin && review.user.toString() !== actorId) {
    return { ok: false, status: 403, message: "You can only delete your own review." };
  }

  const productId = review.product.toString();
  await Review.deleteOne({ _id: review._id });
  await recalculateProductRating(productId);

  return { ok: true, productId };
}
