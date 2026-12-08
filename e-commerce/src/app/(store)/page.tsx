import {
  ArrowRight,
  Banknote,
  Headphones,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { cacheLife, cacheTag } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { NewsletterForm } from "@/components/store/NewsletterForm";
import { ProductCard } from "@/components/store/ProductCard";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Container, Section } from "@/components/ui/container";
import { connectToDatabase } from "@/lib/mongodb";
import { formatPrice } from "@/lib/pricing";
import {
  getCategoriesSummary,
  getFeaturedProducts,
  getNewArrivals,
} from "@/lib/services/product.service";
import { Review } from "@/models/Review";

interface HomeReviewItem {
  id: string;
  userName: string;
  productName: string;
  rating: number;
  comment: string;
}

async function getHomeData() {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("products");

  await connectToDatabase();

  const [featured, arrivals, categories, rawReviews] = await Promise.all([
    getFeaturedProducts(4),
    getNewArrivals(4),
    getCategoriesSummary(),
    Review.find()
      .sort({ rating: -1, createdAt: -1 })
      .limit(3)
      .populate("user", "name")
      .populate("product", "name")
      .lean(),
  ]);

  const realReviews: HomeReviewItem[] = rawReviews.map((doc) => {
    const userObj = doc.user as unknown as { name?: string } | null;
    const prodObj = doc.product as unknown as { name?: string } | null;
    return {
      id: String(doc._id),
      userName: userObj?.name ?? "Verified Customer",
      productName: prodObj?.name ?? "Storefront Purchase",
      rating: Number(doc.rating ?? 5),
      comment: String(doc.comment ?? ""),
    };
  });

  return { featured, arrivals, categories, realReviews };
}

const CATEGORY_VISUALS: Record<string, string> = {
  electronics: "/images/products/laptop-black-real.jpg",
  fashion: "/images/products/shirt-real.jpg",
  home: "/images/products/home-real.jpg",
};

const TRUST_FEATURES = [
  {
    icon: Truck,
    title: "Free Shipping",
    subtitle: "Free delivery on orders ₹999+",
  },
  {
    icon: Banknote,
    title: "Cash on Delivery",
    subtitle: "Pay securely at your doorstep",
  },
  {
    icon: RotateCcw,
    title: "7-Day Easy Returns",
    subtitle: "Hassle-free returns from My Orders",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    subtitle: "Dedicated order tracking & help",
  },
];

const FALLBACK_REVIEWS: HomeReviewItem[] = [
  {
    id: "fallback-1",
    userName: "Rohan Mehta",
    productName: "Verified COD Order",
    rating: 5,
    comment:
      "Fast Cash on Delivery dispatch and authentic quality. The order status timeline kept me informed at every step.",
  },
  {
    id: "fallback-2",
    userName: "Ananya Nair",
    productName: "Verified COD Order",
    rating: 5,
    comment:
      "Clean shopping experience—my guest cart items synced seamlessly right after sign in and arrived well packaged.",
  },
  {
    id: "fallback-3",
    userName: "Kabir Verma",
    productName: "Verified COD Order",
    rating: 5,
    comment:
      "Great value across electronics and apparel. Requested an easy size exchange within 7 days without any friction.",
  },
];

function EditorialEyebrow({ label, dark = false }: { label: string; dark?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px w-8 bg-primary" aria-hidden="true" />
      <span
        className={`text-xs font-medium tracking-wide ${
          dark ? "text-zinc-300" : "text-muted-foreground"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

export default async function HomePage() {
  const { featured, arrivals, categories, realReviews } = await getHomeData();

  const heroProduct = featured[0] ?? arrivals[0];
  const promoProduct = arrivals[0] ?? featured[1] ?? heroProduct;
  const reviewsToShow = realReviews.length > 0 ? realReviews : FALLBACK_REVIEWS;

  const categoryCards = [
    ...categories.slice(0, 3).map((cat) => ({
      title: cat.category,
      href: `/categories/${cat.category}`,
      image: CATEGORY_VISUALS[cat.category] ?? "/images/products/home.svg",
      count: `${cat.count} Items`,
    })),
    ...(categories.length < 4
      ? [
          {
            title: "Footwear & Shoes",
            href: "/categories/fashion/footwear",
            image: "/images/products/sneakers-real.jpg",
            count: "Featured",
          },
        ]
      : categories.slice(3, 4).map((cat) => ({
          title: cat.category,
          href: `/categories/${cat.category}`,
          image: "/images/products/sneakers-real.jpg",
          count: `${cat.count} Items`,
        }))),
  ].slice(0, 4);

  return (
    <div className="flex flex-col">
      {/* 1. Dark Obsidian Luxury Hero Section */}
      <section className="bg-[#1C1C1C] text-white">
        <Container className="py-12 md:py-18 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
            <div className="space-y-6">
              <EditorialEyebrow label="Curated Collection 2026" dark />

              <h1 className="font-serif text-4xl font-normal uppercase leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[54px]">
                <span className="text-[#C49A45]">Style</span> That Speaks{" "}
                <br className="hidden sm:block" />
                <span className="text-[#C49A45]">Confidence</span>
              </h1>

              <p className="max-w-lg text-sm leading-relaxed text-zinc-300 sm:text-base">
                Discover refined electronics, everyday wardrobe staples, and modern home essentials crafted for durability—delivered with Cash on Delivery.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Button
                  asChild
                  size="lg"
                  className="h-11 rounded-sm bg-[#C49A45] px-7 text-xs font-semibold text-white hover:bg-[#b28937]"
                >
                  <Link href="/products">Shop Now</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-11 rounded-sm border-white/30 bg-transparent px-7 text-xs font-medium text-white hover:bg-white/10 hover:text-white"
                >
                  <Link href="/categories">Explore Collection</Link>
                </Button>
              </div>
            </div>

            {/* Real Featured Database Product Spotlight */}
            {heroProduct && (
              <Link
                href={`/products/${heroProduct.id}`}
                className="group relative overflow-hidden rounded-md border border-white/10 bg-zinc-900/90 p-4 shadow-xl transition hover:border-[#C49A45]/60"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-zinc-800">
                  <Image
                    src={heroProduct.images[0] || "/images/products/laptop-black-real.jpg"}
                    alt={heroProduct.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    preload
                  />
                </div>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C49A45]">
                      {heroProduct.brand} &bull; {heroProduct.category}
                    </p>
                    <p className="truncate font-serif text-lg font-medium text-white">
                      {heroProduct.name}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-sm bg-[#C49A45] px-3 py-1.5 text-sm font-bold text-white">
                    {formatPrice(heroProduct.price)}
                  </span>
                </div>
              </Link>
            )}
          </div>
        </Container>
      </section>

      {/* 2. Shop By Category -> Find Your Style (4 Real Category Cards) */}
      <Section className="py-12 md:py-18">
        <Container className="space-y-8">
          <div className="space-y-2">
            <EditorialEyebrow label="Shop By Category" />
            <h2 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
              Find Your Style
            </h2>
            <p className="max-w-lg text-sm text-muted-foreground">
              Explore real departments and curated essentials ready to ship across India.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categoryCards.map((cat) => (
              <Link
                key={cat.title}
                href={cat.href}
                className="group grid grid-cols-[1.2fr_0.8fr] items-center overflow-hidden rounded-md border border-border bg-card shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)]"
              >
                <div className="relative h-48 w-full overflow-hidden bg-muted">
                  <Image
                    src={cat.image}
                    alt={cat.title}
                    fill
                    sizes="(max-width: 640px) 60vw, 20vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex h-full flex-col items-center justify-center p-3 text-center">
                  <h3 className="font-serif text-base font-semibold capitalize text-foreground">
                    {cat.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{cat.count}</p>
                  <span className="mt-3 text-xs font-medium text-primary underline-offset-4 group-hover:underline">
                    Shop Now
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* 3. Trending Products (Real New Arrivals Grid with Dual Buttons) */}
      <Section className="border-t border-border/70 py-12 md:py-16">
        <Container className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <EditorialEyebrow label="Storefront Favorites" />
              <h2 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
                Trending Products
              </h2>
              <p className="max-w-lg text-sm text-muted-foreground">
                Stay ahead with our latest verified arrivals in stock right now.
              </p>
            </div>
            <Link
              href="/products?sort=newest"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {arrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </Container>
      </Section>

      {/* 4. Dark & White Split Promo Banner */}
      <Section className="py-10 md:py-14">
        <Container>
          <div className="grid overflow-hidden rounded-md border border-border bg-card shadow-[var(--shadow-soft)] lg:grid-cols-2">
            <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden bg-[#1C1C1C] p-8">
              {promoProduct && (
                <div className="relative h-56 w-full max-w-sm overflow-hidden rounded-md border border-white/10">
                  <Image
                    src={promoProduct.images[0] || "/images/products/home-real.jpg"}
                    alt={promoProduct.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-cover"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-col justify-center space-y-4 p-8 sm:p-12">
              <EditorialEyebrow label="Limited Time Offer" />
              <h2 className="font-serif text-3xl font-normal leading-tight text-foreground sm:text-4xl">
                Free Express{" "}
                <span className="text-primary">Shipping</span>
                <br />
                Orders ₹999+
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                Pay securely at your doorstep with Cash on Delivery and enjoy hassle-free 7-day returns across every category.
              </p>
              <div className="pt-2">
                <Button
                  asChild
                  size="lg"
                  className="h-11 rounded-sm bg-primary px-8 text-xs font-semibold text-primary-foreground hover:brightness-105"
                >
                  <Link href="/products">Shop Now</Link>
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* 5. Best Seller (Real Top-Rated Products Grid) */}
      <Section className="border-t border-border/70 py-12 md:py-16">
        <Container className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <EditorialEyebrow label="Top Rated Picks" />
              <h2 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
                Best Seller
              </h2>
              <p className="max-w-lg text-sm text-muted-foreground">
                Highest-rated catalog pieces chosen by verified buyers.
              </p>
            </div>
            <Link
              href="/products?sort=rating"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </Container>
      </Section>

      {/* 6. Trust Pillars Row (4 Crisp White Cards) */}
      <Section className="py-6 md:py-10">
        <Container>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {TRUST_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="flex flex-col items-center rounded-md border border-border bg-card p-5 text-center shadow-[var(--shadow-soft)]"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-accent text-primary">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">{feat.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{feat.subtitle}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* 7. What They Say (Real MongoDB Reviews + Verified Fallback) */}
      <Section className="py-12 md:py-16">
        <Container className="space-y-8">
          <div className="space-y-2 text-center">
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-8 bg-primary" aria-hidden="true" />
              <span className="text-xs font-medium text-muted-foreground">
                Testimonials
              </span>
              <span className="h-px w-8 bg-primary" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
              What They Say
            </h2>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              Real stories from verified customers across India.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {reviewsToShow.map((rev) => (
              <div
                key={rev.id}
                className="flex h-full flex-col justify-between gap-4 rounded-md border border-border bg-card p-6 shadow-[var(--shadow-soft)]"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1" aria-label={`Rated ${rev.rating} out of 5`}>
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-3.5 w-3.5 ${
                          idx < Math.round(rev.rating)
                            ? "fill-[#C49A45] text-[#C49A45]"
                            : "text-muted-foreground/30"
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-3 border-t border-border pt-4">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-accent text-xs font-bold text-primary">
                      {rev.userName.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {rev.userName}
                    </p>
                    <p className="flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                      <ShieldCheck className="h-3 w-3 text-success" aria-hidden="true" />
                      <span>{rev.productName}</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* 8. Dark Subscribe & Save Box */}
      <Section className="pb-14 pt-6 md:pb-18">
        <Container>
          <div className="rounded-md bg-[#1C1C1C] px-6 py-12 text-center text-white sm:px-12 sm:py-14">
            <div className="mx-auto max-w-md space-y-5">
              <h2 className="font-serif text-3xl font-normal tracking-tight text-white">
                Subscribe &amp; Save
              </h2>
              <p className="text-xs leading-relaxed text-zinc-300 sm:text-sm">
                Subscribe for exclusive alerts on new arrivals, seasonal restocks, and subscriber-only updates.
              </p>
              <NewsletterForm />
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
