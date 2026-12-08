import { PackageSearch, SlidersHorizontal } from "lucide-react";
import { cacheLife, cacheTag } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCard } from "@/components/store/ProductCard";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, type BreadcrumbItem } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategoriesSummary, listProducts } from "@/lib/services/product.service";

export async function generateStaticParams() {
  const categories = await getCategoriesSummary();
  const params: { slug: string[] }[] = [];
  for (const cat of categories) {
    params.push({ slug: [cat.category] });
    for (const sub of cat.subCategories) {
      params.push({ slug: [cat.category, sub.name] });
    }
  }
  return params.length > 0 ? params : [{ slug: ["electronics"] }];
}

async function getCategoryProducts(category: string, subCategory?: string) {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("products");
  return listProducts({
    category,
    subCategory,
    limit: 24,
    onlyActive: true,
  });
}

async function CategoryProductsContent({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  if (!slug || slug.length === 0 || slug.length > 2) {
    notFound();
  }

  const category = decodeURIComponent(slug[0]).toLowerCase();
  const subCategory = slug[1] ? decodeURIComponent(slug[1]).toLowerCase() : undefined;

  const result = await getCategoryProducts(category, subCategory);

  const breadcrumbs: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: "Categories", href: "/categories" },
    {
      label: category,
      href: subCategory ? `/categories/${category}` : undefined,
    },
  ];
  if (subCategory) {
    breadcrumbs.push({ label: subCategory });
  }

  return (
    <Container className="space-y-8 py-10 md:py-14">
      <PageHeader
        breadcrumbs={breadcrumbs}
        title={subCategory ? `${category} — ${subCategory}` : category}
        description={`${result.total} ${result.total === 1 ? "product" : "products"} found`}
        actions={
          <Button asChild variant="outline" size="sm" className="gap-2">
            <Link
              href={
                subCategory
                  ? `/products?category=${encodeURIComponent(category)}&subCategory=${encodeURIComponent(subCategory)}`
                  : `/products?category=${encodeURIComponent(category)}`
              }
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Filter &amp; Sort in Catalog</span>
            </Link>
          </Button>
        }
      />

      {result.items.length === 0 ? (
        <EmptyState
          icon={<PackageSearch className="h-6 w-6 text-primary" aria-hidden="true" />}
          title="No products in this category yet"
          description="Explore our full catalog to discover available items."
          actionHref="/products"
          actionLabel="Browse All Products"
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {result.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </Container>
  );
}

export default function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <Container className="py-10">
          <Skeleton className="h-80 w-full" />
        </Container>
      }
    >
      <CategoryProductsContent params={params} />
    </Suspense>
  );
}
