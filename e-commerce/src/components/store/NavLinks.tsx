"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home", key: "home" },
  { href: "/products", label: "Shop", key: "shop" },
  { href: "/categories", label: "Categories", key: "collections" },
  { href: "/products?sort=newest", label: "New Arrivals", key: "new" },
  { href: "/about", label: "About", key: "about" },
  { href: "/contact", label: "Contact", key: "contact" },
];

export function NavLinks() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const sort = searchParams.get("sort");

  return (
    <div className="hidden items-center gap-1 lg:flex">
      {NAV_LINKS.map((link) => {
        let isActive = false;
        if (link.key === "home") {
          isActive = pathname === "/";
        } else if (link.key === "collections") {
          isActive = pathname === "/categories" || pathname.startsWith("/categories/");
        } else if (link.key === "new") {
          isActive = pathname === "/products" && sort === "newest";
        } else if (link.key === "shop") {
          isActive = pathname === "/products" && sort !== "newest";
        } else {
          isActive = pathname === link.href;
        }

        return (
          <Link
            key={link.key}
            href={link.href}
            className={cn(
              "whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors",
              isActive
                ? "bg-primary font-semibold text-primary-foreground shadow-2xs"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}
