import { Package, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminProductsFilterBar } from "@/components/admin/AdminProductsFilterBar";
import { ProductRowActions } from "@/components/admin/ProductRowActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { RatingStars } from "@/components/ui/rating-stars";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPrice } from "@/lib/pricing";
import { getCategoriesSummary, listProducts } from "@/lib/services/product.service";

interface AdminProductsSearchParams {
  search?: string;
  category?: string;
  page?: string;
}

function buildAdminProductsUrl(params: {
  search?: string;
  category?: string;
  page?: number;
}) {
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  if (params.category) qs.set("category", params.category);
  if (params.page && params.page > 1) qs.set("page", String(params.page));
  const s = qs.toString();
  return s ? `/admin/products?${s}` : "/admin/products";
}

async function AdminProductsContent({
  searchParams,
}: {
  searchParams: Promise<AdminProductsSearchParams>;
}) {
  await connection();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);

  const [result, categoriesSummary] = await Promise.all([
    listProducts({
      search: params.search,
      category: params.category,
      onlyActive: false,
      page,
      limit: 12,
    }),
    getCategoriesSummary(),
  ]);

  const categories = categoriesSummary.map((c) => c.category);

  return (
    <div className="space-y-5">
      <AdminProductsFilterBar categories={categories} />

      {result.items.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6 text-primary" aria-hidden="true" />}
          title="No products found"
          description="Try clearing your search filter or add a new product."
          actionHref="/admin/products/new"
          actionLabel="Add Product"
        />
      ) : (
        <>
          <Card className="overflow-hidden">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-card">
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.items.map((p) => (
                  <TableRow key={p.id} className="even:bg-muted/25">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                          <Image
                            src={p.images[0] || "/images/products/home.svg"}
                            alt={p.name}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">{p.name}</p>
                          <p className="text-xs text-muted-foreground">{p.brand}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="capitalize text-muted-foreground">
                      {p.category} / {p.subCategory}
                    </TableCell>
                    <TableCell className="font-semibold">{formatPrice(p.price)}</TableCell>
                    <TableCell>
                      {p.stock === 0 ? (
                        <Badge variant="destructive">Out of Stock</Badge>
                      ) : p.stock <= 5 ? (
                        <Badge variant="warning">{p.stock} left</Badge>
                      ) : (
                        <span className="font-medium text-foreground">{p.stock}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <RatingStars rating={p.rating} count={p.numReviews} />
                    </TableCell>
                    <TableCell>
                      <Badge variant={p.isActive ? "success" : "secondary"}>
                        {p.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <ProductRowActions productId={p.id} productName={p.name} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {result.totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                {result.page > 1 && (
                  <PaginationItem>
                    <PaginationPrevious
                      href={buildAdminProductsUrl({
                        search: params.search,
                        category: params.category,
                        page: result.page - 1,
                      })}
                    />
                  </PaginationItem>
                )}
                {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((p) => (
                  <PaginationItem key={p}>
                    <PaginationLink
                      href={buildAdminProductsUrl({
                        search: params.search,
                        category: params.category,
                        page: p,
                      })}
                      isActive={p === result.page}
                    >
                      {p}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                {result.page < result.totalPages && (
                  <PaginationItem>
                    <PaginationNext
                      href={buildAdminProductsUrl({
                        search: params.search,
                        category: params.category,
                        page: result.page + 1,
                      })}
                    />
                  </PaginationItem>
                )}
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  );
}

export default function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<AdminProductsSearchParams>;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Products Management
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit, deactivate, or delete storefront inventory.
          </p>
        </div>
        <Button asChild className="gap-1.5">
          <Link href="/admin/products/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Product</span>
          </Link>
        </Button>
      </div>

      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <AdminProductsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
