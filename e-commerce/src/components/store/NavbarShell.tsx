"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function NavbarShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-200 backdrop-blur-md",
        scrolled
          ? "border-b border-border bg-background/90 shadow-[var(--shadow-soft)]"
          : "border-b border-transparent bg-background/80"
      )}
    >
      {children}
    </header>
  );
}
