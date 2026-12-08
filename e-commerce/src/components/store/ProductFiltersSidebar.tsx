"use client";

import { SlidersHorizontal } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useCatalogAvailability } from "@/components/store/CatalogAvailabilityContext";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import type { CategorySummary } from "@/types";

export function ProductFiltersSidebar({
  categories,
  brands,
  onNavigate,
}: {
  categories: CategorySummary[];
  brands: string[];
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { availability, setAvailability } = useCatalogAvailability();

  const activeCategory = searchParams.get("category") ?? "";
  const activeSubCategory = searchParams.get("subCategory") ?? "";
  const activeBrand = searchParams.get("brand") ?? "";
  const activeSort = searchParams.get("sort") ?? "";

  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  function pushParams(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(updates)) {
      if (!val) next.delete(key);
      else next.set(key, val);
    }
    next.delete("page");
    const qs = next.toString();
    router.push(qs ? `/products?${qs}` : "/products");
    onNavigate?.();
  }

  function handlePriceSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushParams({
      minPrice: minPrice.trim() || null,
      maxPrice: maxPrice.trim() || null,
    });
  }

  function handleReset() {
    setMinPrice("");
    setMaxPrice("");
    setAvailability("all");
    router.push("/products");
    onNavigate?.();
  }

  const sliderMaxVal = Number(maxPrice) || 150000;

  const subcategoryList = categories
    .filter((cat) => !activeCategory || cat.category === activeCategory)
    .flatMap((cat) =>
      cat.subCategories.map((sub) => ({
        category: cat.category,
        name: sub.name,
        count: sub.count,
      }))
    );

  return (
    <div className="space-y-3 border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-foreground" aria-hidden="true" />
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-foreground">
            Filters
          </h2>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="h-8 rounded-none px-2.5 text-xs text-muted-foreground hover:text-foreground"
        >
          Clear all
        </Button>
      </div>

      <Separator />

      <Accordion
        type="multiple"
        defaultValue={[
          "category",
          "subcategory",
          "brand",
          "price",
          "availability",
          "ratings",
        ]}
        className="w-full"
      >
        {/* 1. Category */}
        <AccordionItem value="category">
          <AccordionTrigger>Category</AccordionTrigger>
          <AccordionContent>
            <ul className="space-y-1 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => pushParams({ category: null, subCategory: null })}
                  className={cn(
                    "w-full cursor-pointer rounded-full px-3 py-1.5 text-left capitalize transition",
                    !activeCategory
                      ? "bg-primary font-semibold text-primary-foreground"
                      : "text-foreground hover:bg-secondary"
                  )}
                >
                  All Categories
                </button>
              </li>
              {categories.map((cat) => {
                const isCatActive = activeCategory === cat.category;
                return (
                  <li key={cat.category}>
                    <button
                      type="button"
                      onClick={() =>
                        pushParams({
                          category: isCatActive ? null : cat.category,
                          subCategory: null,
                        })
                      }
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between rounded-full px-3 py-1.5 text-left capitalize transition",
                        isCatActive
                          ? "bg-primary font-semibold text-primary-foreground"
                          : "text-foreground hover:bg-secondary"
                      )}
                    >
                      <span>{cat.category}</span>
                      <span className="text-xs opacity-75">{cat.count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </AccordionContent>
        </AccordionItem>

        {/* 2. Subcategory */}
        <AccordionItem value="subcategory">
          <AccordionTrigger>Subcategory</AccordionTrigger>
          <AccordionContent>
            <ul className="max-h-48 space-y-1 overflow-y-auto pr-1 text-sm">
              {subcategoryList.map((sub) => {
                const isSubActive =
                  activeCategory === sub.category && activeSubCategory === sub.name;
                return (
                  <li key={`${sub.category}-${sub.name}`}>
                    <button
                      type="button"
                      onClick={() =>
                        pushParams({
                          category: sub.category,
                          subCategory: isSubActive ? null : sub.name,
                        })
                      }
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between rounded-full px-3 py-1.5 text-left text-xs capitalize transition",
                        isSubActive
                          ? "bg-accent font-semibold text-accent-foreground"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}
                    >
                      <span>
                        {!activeCategory ? `${sub.category} / ${sub.name}` : sub.name}
                      </span>
                      <span>{sub.count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </AccordionContent>
        </AccordionItem>

        {/* 3. Brand */}
        <AccordionItem value="brand">
          <AccordionTrigger>Brand</AccordionTrigger>
          <AccordionContent>
            <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
              {brands.map((brand) => {
                const isSelected = activeBrand.toLowerCase() === brand.toLowerCase();
                const checkboxId = `brand-filter-${brand.toLowerCase().replace(/\s+/g, "-")}`;
                return (
                  <label
                    key={brand}
                    htmlFor={checkboxId}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1.5 py-1 text-sm text-foreground hover:bg-secondary/60"
                  >
                    <Checkbox
                      id={checkboxId}
                      checked={isSelected}
                      onCheckedChange={() =>
                        pushParams({ brand: isSelected ? null : brand })
                      }
                    />
                    <span>{brand}</span>
                  </label>
                );
              })}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* 4. Price Range */}
        <AccordionItem value="price">
          <AccordionTrigger>Price Range</AccordionTrigger>
          <AccordionContent>
            <form onSubmit={handlePriceSubmit} className="space-y-3 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Max Budget</span>
                <span className="font-semibold text-foreground">
                  Up to ₹{sliderMaxVal.toLocaleString("en-IN")}
                </span>
              </div>

              <Slider
                min={500}
                max={150000}
                step={500}
                aria-label="Maximum price slider"
                value={[Math.min(150000, Math.max(500, sliderMaxVal))]}
                onValueChange={(vals) => {
                  if (typeof vals[0] === "number") {
                    setMaxPrice(String(vals[0]));
                  }
                }}
              />

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="filter-min-price" className="sr-only">
                    Minimum price
                  </Label>
                  <Input
                    id="filter-min-price"
                    type="number"
                    min={0}
                    placeholder="Min ₹"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>
                <div>
                  <Label htmlFor="filter-max-price" className="sr-only">
                    Maximum price
                  </Label>
                  <Input
                    id="filter-max-price"
                    type="number"
                    min={0}
                    placeholder="Max ₹"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>
              </div>
              <Button type="submit" size="sm" className="w-full rounded-full">
                Apply Price
              </Button>
            </form>
          </AccordionContent>
        </AccordionItem>

        {/* 5. Availability */}
        <AccordionItem value="availability">
          <AccordionTrigger>Availability</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              <label
                htmlFor="filter-in-stock"
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1.5 py-1 text-sm text-foreground hover:bg-secondary/60"
              >
                <Checkbox
                  id="filter-in-stock"
                  checked={availability === "in_stock"}
                  onCheckedChange={(checked) =>
                    setAvailability(checked ? "in_stock" : "all")
                  }
                />
                <span>In stock</span>
              </label>

              <label
                htmlFor="filter-out-of-stock"
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1.5 py-1 text-sm text-foreground hover:bg-secondary/60"
              >
                <Checkbox
                  id="filter-out-of-stock"
                  checked={availability === "out_of_stock"}
                  onCheckedChange={(checked) =>
                    setAvailability(checked ? "out_of_stock" : "all")
                  }
                />
                <span>Out of stock</span>
              </label>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* 6. Ratings */}
        <AccordionItem value="ratings">
          <AccordionTrigger>Ratings</AccordionTrigger>
          <AccordionContent>
            <button
              type="button"
              onClick={() =>
                pushParams({ sort: activeSort === "rating" ? null : "rating" })
              }
              className={cn(
                "flex w-full cursor-pointer items-center justify-between rounded-full border px-3.5 py-2 text-xs font-medium transition",
                activeSort === "rating"
                  ? "border-primary bg-accent text-accent-foreground"
                  : "border-border text-foreground hover:bg-secondary"
              )}
            >
              <span>★ 4+ &amp; Top Rated First</span>
              <span>{activeSort === "rating" ? "Active" : "Sort"}</span>
            </button>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
