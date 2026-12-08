"use client";

import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function AdminProductsFilterBar({ categories }: { categories: string[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const activeCategory = searchParams.get("category") ?? "ALL";

  function pushQuery(nextSearch: string, nextCategory: string) {
    const qs = new URLSearchParams();
    if (nextSearch.trim()) qs.set("search", nextSearch.trim());
    if (nextCategory && nextCategory !== "ALL") qs.set("category", nextCategory);
    const s = qs.toString();
    router.push(s ? `/admin/products?${s}` : "/admin/products");
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        pushQuery(search, activeCategory);
      }}
      className="flex flex-wrap items-center gap-3"
    >
      <label htmlFor="admin-products-search" className="sr-only">
        Search products
      </label>
      <div className="relative w-full max-w-xs">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          id="admin-products-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or brand..."
          className="pl-9"
        />
      </div>

      <Select
        value={activeCategory}
        onValueChange={(val) => pushQuery(search, val)}
      >
        <SelectTrigger aria-label="Filter by category" className="w-44 capitalize">
          <SelectValue placeholder="All Categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All Categories</SelectItem>
          {categories.map((cat) => (
            <SelectItem key={cat} value={cat} className="capitalize">
              {cat}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button type="submit">Filter</Button>
    </form>
  );
}
