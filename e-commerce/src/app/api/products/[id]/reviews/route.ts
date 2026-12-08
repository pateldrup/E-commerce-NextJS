import { NextResponse, type NextRequest } from "next/server";
import { getProductById } from "@/lib/services/product.service";
import { getReviewsByProduct } from "@/lib/services/review.service";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    const reviews = await getReviewsByProduct(id);
    return NextResponse.json({ reviews, rating: product.rating, numReviews: product.numReviews }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to load reviews." }, { status: 500 });
  }
}
