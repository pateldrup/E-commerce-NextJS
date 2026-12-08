import { cacheLife, cacheTag } from "next/cache";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { getCategoriesSummary } from "@/lib/services/product.service";

async function getCachedCategories() {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("products");
  return getCategoriesSummary();
}

export default async function CategoriesPage() {
  const categories = await getCachedCategories();

  return (
    <Container className="space-y-8 py-10 md:py-14">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Categories" }]}
        title="All Categories"
        description="Select a category or subcategory to browse matching products."
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Card key={cat.category}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>
                <Link
                  href={`/categories/${cat.category}`}
                  className="capitalize hover:text-primary hover:underline"
                >
                  {cat.category}
                </Link>
              </CardTitle>
              <Badge variant="secondary">{cat.count}</Badge>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {cat.subCategories.map((sub) => (
                  <li key={sub.name}>
                    <Link
                      href={`/categories/${cat.category}/${sub.name}`}
                      className="flex min-h-11 items-center justify-between rounded-xl border border-border px-3.5 py-2 text-sm capitalize text-foreground transition hover:bg-secondary"
                    >
                      <span>{sub.name}</span>
                      <span className="text-xs text-muted-foreground">{sub.count} items</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </Container>
  );
}
