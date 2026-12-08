"use client";

import { Heart, Package, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { SessionUser } from "@/lib/auth-helpers";
import { cn } from "@/lib/utils";

const ACCOUNT_LINKS = [
  { href: "/orders", label: "My Orders", icon: Package },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account", label: "Profile", icon: User },
];

export function AccountSidebar({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  const initials = user.name
    .trim()
    .split(/\s+/)
    .map((p) => p[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className="space-y-4">
      <Card className="p-4">
        <div className="flex items-center gap-3 pb-3">
          <Avatar className="h-10 w-10">
            {user.image && <AvatarImage src={user.image} alt={user.name} />}
            <AvatarFallback className="bg-primary text-xs font-bold text-primary-foreground">
              {initials || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <Separator className="mb-3" />

        {/* Horizontal tab bar on mobile, vertical sidebar on desktop */}
        <nav
          aria-label="Account navigation"
          className="flex flex-row gap-1.5 overflow-x-auto lg:flex-col"
        >
          {ACCOUNT_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/orders"
                ? pathname === "/orders" || pathname.startsWith("/orders/")
                : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition",
                  active
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </Card>
    </aside>
  );
}
