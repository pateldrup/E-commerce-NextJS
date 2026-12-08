import { Banknote, CheckCircle2, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { cacheLife, cacheTag } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackButton } from "@/components/store/BackButton";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductDetailActions } from "@/components/store/ProductDetailActions";
import { ProductImageGallery } from "@/components/store/ProductImageGallery";
import { ReviewForm } from "@/components/store/ReviewForm";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PriceTag } from "@/components/ui/price-tag";
import { RatingStars } from "@/components/ui/rating-stars";
import { SectionHeading } from "@/components/ui/section-heading";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  getProductById,
  getRelatedProducts,
  getStaticProductIds,
} from "@/lib/services/product.service";
import {
  getReviewEligibility,
  getReviewsByProduct,
} from "@/lib/services/review.service";
import type { ProductDTO } from "@/types";

export async function generateStaticParams() {
  const ids = await getStaticProductIds(10);
  if (ids.length === 0) return [{ id: "placeholder" }];
  return ids.map((id) => ({ id }));
}

async function getCachedProduct(id: string) {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("products");
  return getProductById(id);
}

async function getCachedRelated(product: ProductDTO) {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("products");
  return getRelatedProducts(product, 4);
}

async function ProductReviewsSection({
  productId,
  rating,
  numReviews,
}: {
  productId: string;
  rating: number;
  numReviews: number;
}) {
  const user = await getSessionUser();
  const [reviews, eligibility] = await Promise.all([
    getReviewsByProduct(productId),
    user
      ? getReviewEligibility(user.id, productId)
      : Promise.resolve({ isVerifiedBuyer: false, existingReview: null }),
  ]);

  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
    return { star, count, pct };
  });

  return (
    <div className="space-y-8">
      {/* Header row matching SHOP.CO "All Reviews (count)" */}
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-xl font-bold text-foreground sm:text-2xl">
          All Reviews{" "}
          <span className="text-sm font-normal text-muted-foreground sm:text-base">
            ({numReviews})
          </span>
        </h2>
      </div>

      {/* Rating Summary + Distribution Bars */}
      <div className="border border-border bg-card p-6">
        <div className="grid gap-6 sm:grid-cols-[200px_1fr] sm:items-center">
          <div className="space-y-1.5 text-center sm:border-r sm:border-border sm:pr-6">
            <p className="text-4xl font-black tracking-tight text-foreground">
              {rating.toFixed(1)}
            </p>
            <RatingStars rating={rating} size="md" />
            <p className="text-xs text-muted-foreground">
              Based on {numReviews} {numReviews === 1 ? "review" : "reviews"}
            </p>
          </div>

          <div className="space-y-2">
            {distribution.map((row) => (
              <div key={row.star} className="flex items-center gap-3 text-xs">
                <span className="w-10 font-medium text-foreground">{row.star} ★</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-[#FFC633]"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
                <span className="w-10 text-right text-muted-foreground">{row.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ReviewForm
        productId={productId}
        isLoggedIn={Boolean(user)}
        isVerifiedBuyer={eligibility.isVerifiedBuyer}
        existingReview={eligibility.existingReview}
      />

      {reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">No reviews yet for this product.</p>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="flex flex-col justify-between gap-4 border border-border bg-card p-6 sm:p-7"
            >
              <div className="space-y-3">
                <RatingStars rating={review.rating} />
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-bold text-foreground sm:text-lg">
                    {review.userName}
                  </span>
                  <Badge variant="success" className="gap-1 rounded-full text-[11px]">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    <span>Verified purchase</span>
                  </Badge>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  &ldquo;{review.comment}&rdquo;
                </p>
              </div>
              <p className="text-xs font-medium text-muted-foreground">
                Posted on{" "}
                {new Date(review.createdAt).toLocaleDateString("en-IN", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

async function RelatedProductsSection({ product }: { product: ProductDTO }) {
  const related = await getCachedRelated(product);
  if (related.length === 0) return null;

  return (
    <section className="space-y-8 border-t border-border pt-12">
      <SectionHeading title="You Might Also Like" align="center" />
      <div className="grid grid-cols-1 gap-6 min-[420px]:grid-cols-2 lg:grid-cols-4">
        {related.slice(0, 4).map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </section>
  );
}

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getCachedProduct(id);

  if (!product) {
    notFound();
  }

  const inStock = product.stock > 0;
  const lowStock = inStock && product.stock <= 5;

  return (
    <div className="space-y-12 pb-20 md:pb-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackButton label="Back to products" />
        <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground sm:text-sm">
          <Link href="/" className="hover:text-foreground hover:underline">
            Home
          </Link>{" "}
          &rsaquo;{" "}
          <Link href="/products" className="hover:text-foreground hover:underline">
            Shop
          </Link>{" "}
          &rsaquo;{" "}
          <Link
            href={`/categories/${product.category}`}
            className="capitalize hover:text-foreground hover:underline"
          >
            {product.category}
          </Link>{" "}
          &rsaquo;{" "}
          <Link
            href={`/categories/${product.category}/${product.subCategory}`}
            className="capitalize text-foreground hover:underline"
          >
            {product.subCategory}
          </Link>
        </nav>
      </div>

      {/* 2-Column Hero Details (Left: Main Image + Vertical Thumbs | Right: Bordered Spec Card) */}
      <div className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
        <ProductImageGallery images={product.images} productName={product.name} />

        <div className="space-y-5 border border-border bg-card p-6 sm:p-8 lg:sticky lg:top-24">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {product.brand} &bull; <span className="capitalize">{product.category}</span>
            </p>
            <h1 className="text-xl font-black uppercase tracking-tight text-foreground sm:text-2xl">
              {product.name}
            </h1>
            <div className="flex flex-wrap items-center gap-3 pt-0.5">
              <RatingStars rating={product.rating} count={product.numReviews} size="md" />
              {!inStock ? (
                <Badge variant="destructive" className="rounded-none">
                  Out of Stock
                </Badge>
              ) : lowStock ? (
                <Badge variant="warning" className="rounded-none">
                  Low Stock ({product.stock} left)
                </Badge>
              ) : (
                <Badge variant="success" className="rounded-none">
                  In Stock ({product.stock} available)
                </Badge>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <PriceTag price={product.price} size="lg" />
            <p className="text-[11px] text-muted-foreground">MRP incl. of all taxes</p>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {product.description}
          </p>

          <Separator />

          <ProductDetailActions product={product} />

          <Separator />

          <div className="grid gap-2.5 pt-1 text-xs text-muted-foreground">
            <div className="flex items-center gap-2.5 text-foreground">
              <Truck className="h-4 w-4 text-foreground" aria-hidden="true" />
              <span>Free delivery on orders ₹999+</span>
            </div>
            <div className="flex items-center gap-2.5 text-foreground">
              <Banknote className="h-4 w-4 text-success" aria-hidden="true" />
              <span>Cash on Delivery (COD)</span>
            </div>
            <div className="flex items-center gap-2.5 text-foreground">
              <RotateCcw className="h-4 w-4 text-foreground" aria-hidden="true" />
              <span>Easy 7-day returns</span>
            </div>
            <div className="flex items-center gap-2.5 text-foreground">
              <ShieldCheck className="h-4 w-4 text-foreground" aria-hidden="true" />
              <span>Authentic brand warranty</span>
            </div>
          </div>
        </div>
      </div>

      {/* Underlined Full-Width SHOP.CO Tabs */}
      <Tabs defaultValue="reviews" className="pt-4">
        <TabsList className="grid h-auto w-full grid-cols-3 rounded-none border-b border-border bg-transparent p-0">
          <TabsTrigger
            value="description"
            className="rounded-none border-b-2 border-transparent py-3.5 text-sm font-medium text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-primary data-[state=active]:shadow-none sm:text-base"
          >
            Description
          </TabsTrigger>
          <TabsTrigger
            value="reviews"
            className="rounded-none border-b-2 border-transparent py-3.5 text-sm font-medium text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-primary data-[state=active]:shadow-none sm:text-base"
          >
            Reviews ({product.numReviews})
          </TabsTrigger>
          <TabsTrigger
            value="shipping"
            className="rounded-none border-b-2 border-transparent py-3.5 text-sm font-medium text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-primary data-[state=active]:shadow-none sm:text-base"
          >
            Shipping &amp; Returns
          </TabsTrigger>
        </TabsList>

        <TabsContent value="description" className="pt-6">
          <Card className="rounded-[20px]">
            <CardContent className="space-y-3 pt-6 text-sm leading-relaxed text-muted-foreground">
              <p className="text-foreground">{product.description}</p>
              <Separator />
              <div className="grid gap-2 sm:grid-cols-2">
                <p>
                  <span className="font-semibold text-foreground">Brand:</span> {product.brand}
                </p>
                <p className="capitalize">
                  <span className="font-semibold text-foreground">Category:</span>{" "}
                  {product.category} / {product.subCategory}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews" className="pt-6">
          <Suspense fallback={<Skeleton className="h-64 w-full rounded-[20px]" />}>
            <ProductReviewsSection
              productId={product.id}
              rating={product.rating}
              numReviews={product.numReviews}
            />
          </Suspense>
        </TabsContent>

        <TabsContent value="shipping" className="pt-6">
          <Card className="rounded-[20px]">
            <CardContent className="space-y-3 pt-6 text-sm text-muted-foreground">
              <p>
                <strong className="text-foreground">Shipping:</strong> Orders ₹999 and above ship free across India. Orders under ₹999 incur a flat ₹99 shipping fee.
              </p>
              <p>
                <strong className="text-foreground">Payment:</strong> Cash on Delivery (COD) only—pay directly when your order arrives.
              </p>
              <p>
                <strong className="text-foreground">Returns:</strong> Eligible for return requests within 7 days of delivery directly from your Order Details page.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Related Products */}
      <Suspense fallback={<Skeleton className="h-72 w-full rounded-[20px]" />}>
        <RelatedProductsSection product={product} />
      </Suspense>
    </div>
  );
}
