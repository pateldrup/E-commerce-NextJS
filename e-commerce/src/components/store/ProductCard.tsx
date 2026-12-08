import Image from "next/image";
import Link from "next/link";
import { BuyNowButton } from "@/components/store/BuyNowButton";
import { QuickAddButton } from "@/components/store/QuickAddButton";
import { WishlistToggle } from "@/components/store/WishlistToggle";
import { Badge } from "@/components/ui/badge";
import { PriceTag } from "@/components/ui/price-tag";
import { RatingStars } from "@/components/ui/rating-stars";
import { formatPrice } from "@/lib/pricing";
import type { ProductDTO } from "@/types";

const BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjRjVGMUU4Ii8+PC9zdmc+";

export function ProductCard({
  product,
  layout = "grid",
}: {
  product: ProductDTO;
  layout?: "grid" | "list";
}) {
  const imageSrc = product.images[0] || "/images/products/home.svg";
  const secondImage = product.images[1];
  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= 5;
  const defaultVariant = product.variants[0] ?? "Default";

  if (layout === "list") {
    return (
      <article className="group relative flex flex-col overflow-hidden rounded-md border border-border bg-card shadow-[var(--shadow-soft)] transition-all duration-200 hover:shadow-[var(--shadow-elevated)] sm:flex-row">
        <Link
          href={`/products/${product.id}`}
          className="relative aspect-square w-full shrink-0 overflow-hidden bg-muted sm:w-52"
        >
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            sizes="(max-width: 640px) 100vw, 208px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {outOfStock && (
            <Badge variant="destructive" className="absolute left-3 top-3 rounded-sm">
              Out of Stock
            </Badge>
          )}
          {lowStock && (
            <Badge variant="warning" className="absolute left-3 top-3 rounded-sm">
              Low Stock ({product.stock})
            </Badge>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                {product.category} &bull; {product.brand}
              </p>
              <WishlistToggle productId={product.id} className="h-9 w-9" />
            </div>

            <Link href={`/products/${product.id}`} className="block">
              <h3 className="line-clamp-2 text-lg font-semibold text-card-foreground group-hover:text-primary">
                {product.name}
              </h3>
            </Link>

            <p className="line-clamp-2 text-sm text-muted-foreground">
              {product.description}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
            <div className="space-y-1">
              <PriceTag price={product.price} size="md" />
              <RatingStars rating={product.rating} count={product.numReviews} />
            </div>
            <div className="grid w-full grid-cols-2 gap-2 sm:w-64">
              <QuickAddButton
                productId={product.id}
                name={product.name}
                price={product.price}
                image={imageSrc}
                variant={defaultVariant}
                stock={product.stock}
              />
              <BuyNowButton
                productId={product.id}
                name={product.name}
                price={product.price}
                image={imageSrc}
                variant={defaultVariant}
                stock={product.stock}
              />
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-md border border-border bg-card shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)]">
      {/* Top Square/Portrait Product Image + Badge + Heart */}
      <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-muted/60">
        <Link href={`/products/${product.id}`} className="block h-full w-full">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover transition-all duration-300 group-hover:scale-105 ${
              secondImage ? "group-hover:opacity-0" : ""
            }`}
          />
          {secondImage && (
            <Image
              src={secondImage}
              alt={`${product.name} alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover opacity-0 transition-all duration-300 group-hover:scale-105 group-hover:opacity-100"
            />
          )}
        </Link>

        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1">
          {outOfStock ? (
            <span className="rounded-sm bg-destructive px-2 py-0.5 text-[10px] font-semibold text-destructive-foreground">
              Out of Stock
            </span>
          ) : lowStock ? (
            <span className="rounded-sm bg-amber-600 px-2 py-0.5 text-[10px] font-semibold text-white">
              Low Stock
            </span>
          ) : (
            <span className="rounded-sm bg-[#1C1C1C] px-2 py-0.5 text-[10px] font-semibold text-white">
              In Stock
            </span>
          )}
        </div>

        <div className="absolute right-2.5 top-2.5 z-10">
          <WishlistToggle productId={product.id} className="h-9 w-9 sm:h-8 sm:w-8" />
        </div>
      </div>

      {/* White Card Body: Name, Rating, Price + Dual "Add to cart" & Gold "Buy Now" */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-3 sm:p-4">
        <Link href={`/products/${product.id}`} className="block space-y-1.5">
          <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {product.category} &bull; {product.brand}
          </p>
          <h3 className="line-clamp-1 text-xs font-semibold text-card-foreground group-hover:text-primary sm:text-sm">
            {product.name}
          </h3>
          <RatingStars rating={product.rating} count={product.numReviews} />
          <p className="pt-0.5 text-sm font-bold text-foreground sm:text-base">
            {formatPrice(product.price)}
          </p>
        </Link>

        <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
          <QuickAddButton
            productId={product.id}
            name={product.name}
            price={product.price}
            image={imageSrc}
            variant={defaultVariant}
            stock={product.stock}
          />
          <BuyNowButton
            productId={product.id}
            name={product.name}
            price={product.price}
            image={imageSrc}
            variant={defaultVariant}
            stock={product.stock}
          />
        </div>
      </div>
    </article>
  );
}
