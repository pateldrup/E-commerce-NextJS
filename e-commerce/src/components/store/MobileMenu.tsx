"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { NavbarSearch } from "@/components/store/NavbarSearch";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { SessionUser } from "@/lib/auth-helpers";
import { cn } from "@/lib/utils";

const MAIN_LINKS = [
  { href: "/products", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/products?sort=newest", label: "New Arrivals" },
  { href: "/products?sort=rating", label: "Brands" },
  { href: "/cart", label: "Cart" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const CATEGORY_SHORTCUTS = [
  { href: "/categories/electronics", label: "Electronics" },
  { href: "/categories/fashion", label: "Fashion" },
  { href: "/categories/home", label: "Home & Kitchen" },
];

export function MobileMenu({ user }: { user: SessionUser | null }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4.5 w-4.5" aria-hidden="true" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="flex flex-col overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Storefront</SheetTitle>
            <SheetDescription>Browse catalog, categories, and your account.</SheetDescription>
          </SheetHeader>

          <div className="mt-4">
            <Suspense fallback={<div className="h-9 rounded-full bg-secondary" />}>
              <NavbarSearch onSubmitted={() => setOpen(false)} />
            </Suspense>
          </div>

          <nav aria-label="Mobile links" className="mt-4 flex flex-col gap-1">
            {MAIN_LINKS.map((link) => {
              const baseHref = link.href.split("?")[0];
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname === baseHref || pathname.startsWith(`${baseHref}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-accent text-accent-foreground font-semibold"
                      : "text-foreground hover:bg-secondary"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <Separator className="my-4" />

          <div className="space-y-2">
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Categories
            </p>
            <div className="flex flex-col gap-1">
              {CATEGORY_SHORTCUTS.map((cat) => (
                <Link
                  key={cat.href}
                  href={cat.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-sm transition-colors",
                    pathname.startsWith(cat.href)
                      ? "bg-accent text-accent-foreground font-semibold"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  {cat.label}
                </Link>
              ))}
            </div>
          </div>

          <Separator className="my-4" />

          {user ? (
            <div className="flex flex-col gap-1">
              <Link
                href="/orders"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-secondary"
              >
                My Orders
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-secondary"
              >
                Wishlist
              </Link>
              <Link
                href="/account"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-secondary"
              >
                Profile
              </Link>
              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  onClick={() => setOpen(false)}
                  className="rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground"
                >
                  Admin Panel
                </Link>
              )}
              <div className="mt-2">
                <LogoutButton />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Button asChild variant="outline">
                <Link href="/login" onClick={() => setOpen(false)}>
                  Login
                </Link>
              </Button>
              <Button asChild>
                <Link href="/register" onClick={() => setOpen(false)}>
                  Register
                </Link>
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
