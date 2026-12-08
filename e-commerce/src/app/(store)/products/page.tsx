import { PackageSearch } from "lucide-react";
import { cacheLife, cacheTag } from "next/cache";
import { Suspense } from "react";
import { ProductsToolbarAndGrid } from "@/components/store/ProductsToolbarAndGrid";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, type BreadcrumbItem } from "@/components/ui/page-header";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { listProducts, type ListProductsParams } from "@/lib/services/product.service";

interface ProductsSearchParams {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
}

async function getCachedProductsList(params: ListProductsParams) {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("products");
  return listProducts(params);
}

function buildPageUrl(params: ProductsSearchParams, targetPage: number): string {
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  if (params.category) qs.set("category", params.category);
  if (params.subCategory) qs.set("subCategory", params.subCategory);
  if (params.brand) qs.set("brand", params.brand);
  if (params.minPrice) qs.set("minPrice", params.minPrice);
  if (params.maxPrice) qs.set("maxPrice", params.maxPrice);
  if (params.sort) qs.set("sort", params.sort);
  if (targetPage > 1) qs.set("page", String(targetPage));
  const s = qs.toString();
  return s ? `/products?${s}` : "/products";
}

async function ProductsCatalogSection({
  searchParams,
}: {
  searchParams: Promise<ProductsSearchParams>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const minPrice = params.minPrice ? Number(params.minPrice) : undefined;
  const maxPrice = params.maxPrice ? Number(params.maxPrice) : undefined;

  const result = await getCachedProductsList({
    search: params.search,
    category: params.category,
    subCategory: params.subCategory,
    brand: params.brand,
    minPrice,
    maxPrice,
    sort: params.sort,
    page,
    limit: 9,
    onlyActive: true,
  });

  const breadcrumbs: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    {
      label: "Products",
      href: params.category ? "/products" : undefined,
    },
  ];
  if (params.category) {
    breadcrumbs.push({
      label: params.category,
      href: params.subCategory
        ? `/products?category=${encodeURIComponent(params.category)}`
        : undefined,
    });
  }
  if (params.subCategory) {
    breadcrumbs.push({ label: params.subCategory });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={breadcrumbs}
        title={
          params.subCategory
            ? `PRODUCTS — ${params.category} / ${params.subCategory}`
            : params.category
            ? `PRODUCTS — ${params.category}`
            : "PRODUCTS"
        }
        className="[&_h1]:text-3xl [&_h1]:font-black [&_h1]:uppercase [&_h1]:tracking-tight [&_h1]:sm:text-4xl"
        description={`Showing ${result.items.length} of ${result.total} ${
          result.total === 1 ? "product" : "products"
        }`}
      />

      <ProductsToolbarAndGrid products={result.items} />

      {result.items.length === 0 ? (
        <EmptyState
          icon={<PackageSearch className="h-6 w-6" aria-hidden="true" />}
          title="No products matched your filters"
          description="Try clearing your search query or adjusting the price and brand filters."
          actionHref="/products"
          actionLabel="View All Products"
        />
      ) : (
        result.totalPages > 1 && (
          <Pagination className="pt-4">
            <PaginationContent>
              {result.page > 1 && (
                <PaginationItem>
                  <PaginationPrevious href={buildPageUrl(params, result.page - 1)} />
                </PaginationItem>
              )}
              {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((p) => (
                <PaginationItem key={p}>
                  <PaginationLink href={buildPageUrl(params, p)} isActive={p === result.page}>
                    {p}
                  </PaginationLink>
                </PaginationItem>
              ))}
              {result.page < result.totalPages && (
                <PaginationItem>
                  <PaginationNext href={buildPageUrl(params, result.page + 1)} />
                </PaginationItem>
              )}
            </PaginationContent>
          </Pagination>
        )
      )}
    </div>
  );
}

export default function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<ProductsSearchParams>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-24 w-full" />
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 2xl:grid-cols-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-80 w-full rounded-[var(--radius)]" />
            ))}
          </div>
        </div>
      }
    >
      <ProductsCatalogSection searchParams={searchParams} />
    </Suspense>
  );
}
