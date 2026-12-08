import Link from "next/link";
import { Suspense } from "react";
import { AnnouncementBar } from "@/components/store/AnnouncementBar";
import { CartBadge } from "@/components/store/CartBadge";
import { MobileMenu } from "@/components/store/MobileMenu";
import { NavbarSearch } from "@/components/store/NavbarSearch";
import { NavbarShell } from "@/components/store/NavbarShell";
import { NavLinks } from "@/components/store/NavLinks";
import { UserMenu } from "@/components/store/UserMenu";
import { WishlistBadge } from "@/components/store/WishlistBadge";
import { Container } from "@/components/ui/container";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getSessionUser } from "@/lib/auth-helpers";

async function NavbarMobileControl() {
  const user = await getSessionUser();
  return <MobileMenu user={user} />;
}

async function NavbarUserControl() {
  const user = await getSessionUser();
  return <UserMenu user={user} />;
}

export function Navbar() {
  return (
    <>
      <AnnouncementBar />

      <NavbarShell>
        <Container>
          <nav
            aria-label="Primary navigation"
            className="flex h-16 items-center justify-between gap-4 sm:h-18"
          >
            {/* Left: Mobile Trigger + Serif Luxury Wordmark */}
            <div className="flex items-center gap-3">
              <Suspense
                fallback={
                  <div className="h-10 w-10 rounded-md bg-secondary lg:hidden" />
                }
              >
                <NavbarMobileControl />
              </Suspense>

              <Link
                href="/"
                className="font-serif text-xl font-bold tracking-tight text-foreground sm:text-2xl"
              >
                Store<span className="text-primary">front</span>
              </Link>
            </div>

            {/* Center: Editorial Navigation Links + Compact Search */}
            <div className="hidden items-center gap-6 lg:flex">
              <Suspense fallback={<div className="h-8 w-80" />}>
                <NavLinks />
              </Suspense>
            </div>

            {/* Right: Search, Wishlist, Cart, ThemeToggle, User Account */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="hidden w-40 md:block xl:w-52">
                <Suspense
                  fallback={<div className="h-9 w-full rounded-md bg-secondary" />}
                >
                  <NavbarSearch />
                </Suspense>
              </div>

              <Suspense
                fallback={<div className="h-10 w-10 rounded-full bg-secondary" />}
              >
                <WishlistBadge />
              </Suspense>

              <Suspense
                fallback={<div className="h-10 w-10 rounded-full bg-secondary" />}
              >
                <CartBadge />
              </Suspense>

              <ThemeToggle />

              <Suspense
                fallback={
                  <div className="hidden h-9 w-20 animate-pulse rounded-md bg-secondary sm:block" />
                }
              >
                <NavbarUserControl />
              </Suspense>
            </div>
          </nav>
        </Container>
      </NavbarShell>
    </>
  );
}
