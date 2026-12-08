"use client";

import { LayoutGrid, List, PackageSearch, Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useCatalogAvailability } from "@/components/store/CatalogAvailabilityContext";
import { ProductCard } from "@/components/store/ProductCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ProductDTO } from "@/types";

export function ProductsToolbarAndGrid({ products }: { products: ProductDTO[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { availability, setAvailability } = useCatalogAvailability();

  const [view, setView] = useState<"grid" | "list">("grid");
  const [searchValue, setSearchValue] = useState(searchParams.get("search") ?? "");
  const currentSort = searchParams.get("sort") ?? "newest";

  function updateQuery(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (!v) next.delete(k);
      else next.set(k, v);
    }
    next.delete("page");
    const qs = next.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateQuery({ search: searchValue.trim() || null });
  }

  const activeChips: { key: string; label: string }[] = [];
  const searchVal = searchParams.get("search");
  const catVal = searchParams.get("category");
  const subVal = searchParams.get("subCategory");
  const brandVal = searchParams.get("brand");
  const minVal = searchParams.get("minPrice");
  const maxVal = searchParams.get("maxPrice");

  if (searchVal) activeChips.push({ key: "search", label: `Search: "${searchVal}"` });
  if (catVal) activeChips.push({ key: "category", label: `Category: ${catVal}` });
  if (subVal) activeChips.push({ key: "subCategory", label: `Subcategory: ${subVal}` });
  if (brandVal) activeChips.push({ key: "brand", label: `Brand: ${brandVal}` });
  if (minVal) activeChips.push({ key: "minPrice", label: `Min: ₹${minVal}` });
  if (maxVal) activeChips.push({ key: "maxPrice", label: `Max: ₹${maxVal}` });
  if (currentSort === "rating") {
    activeChips.push({ key: "sort", label: "Rating: Top Rated" });
  }
  if (availability === "in_stock") {
    activeChips.push({ key: "availability", label: "Availability: In Stock" });
  } else if (availability === "out_of_stock") {
    activeChips.push({ key: "availability", label: "Availability: Out of Stock" });
  }

  const displayedProducts = products.filter((p) => {
    if (availability === "in_stock") return p.stock > 0;
    if (availability === "out_of_stock") return p.stock <= 0;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Toolbar: Rounded Search Input + Sort Select + View Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex flex-1 gap-2">
          <label htmlFor="product-search-input" className="sr-only">
            Search products
          </label>
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="product-search-input"
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search"
              className="h-10 rounded-none border border-border bg-secondary/80 pl-10 pr-4 text-sm focus-visible:bg-card"
            />
          </div>
          <Button type="submit" className="h-10 rounded-none px-5 text-xs uppercase tracking-wider">
            Search
          </Button>
        </form>

        <div className="flex items-center gap-2">
          <Select
            value={currentSort}
            onValueChange={(val) => updateQuery({ sort: val })}
          >
            <SelectTrigger aria-label="Sort products" className="h-10 w-44 rounded-none">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="price_asc">Price: Low to High</SelectItem>
              <SelectItem value="price_desc">Price: High to Low</SelectItem>
              <SelectItem value="rating">Top Rated</SelectItem>
            </SelectContent>
          </Select>

          <div
            role="group"
            aria-label="Product layout view"
            className="inline-flex rounded-full border border-border bg-card p-1"
          >
            <Button
              type="button"
              size="icon"
              variant={view === "grid" ? "secondary" : "ghost"}
              onClick={() => setView("grid")}
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              className="h-8 w-8 rounded-full"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant={view === "list" ? "secondary" : "ghost"}
              onClick={() => setView("list")}
              aria-label="List view"
              aria-pressed={view === "list"}
              className="h-8 w-8 rounded-full"
            >
              <List className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Rectangular Studio Filter Row (Screenshot 2 Top-Left) */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: "ALL", key: null },
          { label: "NEWEST", key: "newest" },
          { label: "TOP RATED", key: "rating" },
          { label: "PRICE: LOW → HIGH", key: "price_asc" },
          { label: "PRICE: HIGH → LOW", key: "price_desc" },
        ].map((tab) => {
          const active = tab.key === null ? !searchParams.get("sort") : currentSort === tab.key;
          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => updateQuery({ sort: tab.key })}
              className={`cursor-pointer border px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-wider transition ${
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:border-foreground/60 hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Removable Active Filter Chips Above the Grid */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <Badge
              key={chip.key}
              variant="secondary"
              className="gap-1.5 rounded-full border border-border bg-card py-1 pl-3 pr-1.5 text-xs capitalize"
            >
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={() => {
                  if (chip.key === "availability") {
                    setAvailability("all");
                  } else if (chip.key === "category") {
                    updateQuery({ category: null, subCategory: null });
                  } else {
                    updateQuery({ [chip.key]: null });
                  }
                }}
                aria-label={`Remove ${chip.label}`}
                className="cursor-pointer rounded-full p-0.5 hover:bg-secondary"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </Badge>
          ))}
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={() => {
              setSearchValue("");
              setAvailability("all");
              router.push("/products");
            }}
            className="h-auto px-2 py-0.5 text-xs text-primary"
          >
            Clear all
          </Button>
        </div>
      )}

      {/* Grid (2 on mobile/tablet, 3 on desktop, 4 on very wide/collapsed) or List */}
      {products.length > 0 && displayedProducts.length === 0 ? (
        <EmptyState
          icon={<PackageSearch className="h-6 w-6" aria-hidden="true" />}
          title="No products match this availability filter"
          description="Try switching availability back to all products."
        />
      ) : (
        displayedProducts.length > 0 &&
        (view === "grid" ? (
          <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-3 2xl:grid-cols-4 group-data-[sidebar=closed]/catalog:xl:grid-cols-4">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} layout="grid" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} layout="list" />
            ))}
          </div>
        ))
      )}
    </div>
  );
}
