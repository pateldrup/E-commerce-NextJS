"use client";

import { PanelLeftClose, PanelLeftOpen, SlidersHorizontal } from "lucide-react";
import { Suspense, useState } from "react";
import { CatalogAvailabilityProvider } from "@/components/store/CatalogAvailabilityContext";
import { ProductFiltersSidebar } from "@/components/store/ProductFiltersSidebar";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { CategorySummary } from "@/types";

/**
 * Client wrapper around server-rendered catalog routes (`children`), providing
 * a collapsible desktop left filter sidebar and a slide-over Sheet drawer on mobile.
 */
export function ProductsLayoutShell({
  categories,
  brands,
  children,
}: {
  categories: CategorySummary[];
  brands: string[];
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

  return (
    <CatalogAvailabilityProvider>
      <Container
        data-sidebar={desktopSidebarOpen ? "open" : "closed"}
        className="group/catalog py-8 md:py-12"
      >
        {/* Top Filter Toggle Bar: Mobile Drawer + Desktop Collapsible Toggle */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="hidden lg:block">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDesktopSidebarOpen((prev) => !prev)}
              aria-expanded={desktopSidebarOpen}
              className="gap-2 rounded-full bg-card"
            >
              {desktopSidebarOpen ? (
                <>
                  <PanelLeftClose className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>Hide Filters</span>
                </>
              ) : (
                <>
                  <PanelLeftOpen className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>Show Filters</span>
                </>
              )}
            </Button>
          </div>

          <div className="ml-auto lg:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 rounded-full bg-card">
                  <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>Filters</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="overflow-y-auto">
                <SheetHeader className="mb-4">
                  <SheetTitle>Filter Products</SheetTitle>
                  <SheetDescription>
                    Narrow down by category, brand, price, availability, or rating.
                  </SheetDescription>
                </SheetHeader>
                <Suspense
                  fallback={<div className="h-96 animate-pulse rounded-xl bg-secondary" />}
                >
                  <ProductFiltersSidebar
                    categories={categories}
                    brands={brands}
                    onNavigate={() => setMobileOpen(false)}
                  />
                </Suspense>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <div
          className={cn(
            "grid gap-8 transition-all duration-200",
            desktopSidebarOpen ? "lg:grid-cols-[270px_1fr]" : "lg:grid-cols-1"
          )}
        >
          {desktopSidebarOpen && (
            <aside className="hidden lg:block">
              <Suspense
                fallback={<div className="h-96 animate-pulse rounded-xl bg-secondary" />}
              >
                <ProductFiltersSidebar categories={categories} brands={brands} />
              </Suspense>
            </aside>
          )}
          <div className="min-w-0">{children}</div>
        </div>
      </Container>
    </CatalogAvailabilityProvider>
  );
}
