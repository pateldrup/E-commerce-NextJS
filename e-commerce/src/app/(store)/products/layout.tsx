import { cacheLife, cacheTag } from "next/cache";
import { ProductsLayoutShell } from "@/components/store/ProductsLayoutShell";
import { getFilterOptions } from "@/lib/services/product.service";

async function getCachedFilters() {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("products");
  return getFilterOptions();
}

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { categories, brands } = await getCachedFilters();

  return (
    <ProductsLayoutShell categories={categories} brands={brands}>
      {children}
    </ProductsLayoutShell>
  );
}
