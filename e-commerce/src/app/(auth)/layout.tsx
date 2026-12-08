import { CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { Footer } from "@/components/store/Footer";
import { Navbar } from "@/components/store/Navbar";
import { Container } from "@/components/ui/container";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="flex flex-1 items-center justify-center bg-muted/40 py-10 md:py-16">
        <Container className="max-w-4xl">
          <div className="grid overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-elevated)] lg:grid-cols-2">
            {/* Left Brand Panel */}
            <div className="hidden flex-col justify-between bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-8 text-white lg:flex">
              <div className="flex items-center gap-3">
                <Image
                  src="/images/logo.svg"
                  alt="Storefront Logo"
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-xl bg-white/10 p-1"
                />
                <span className="text-lg font-bold tracking-tight">Storefront</span>
              </div>

              <div className="space-y-4">
                <h2 className="text-3xl font-bold leading-tight tracking-tight">
                  Curated products, delivered with confidence.
                </h2>
                <p className="text-sm leading-relaxed text-indigo-100">
                  Sign in to sync your shopping cart across devices, check out with Cash on Delivery, and track every milestone.
                </p>
              </div>

              <ul className="space-y-2.5 text-xs text-indigo-100">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  <span>Automatic guest-to-account cart merge</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  <span>Free delivery on orders ₹999+ &amp; 7-day returns</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  <span>Verified buyer reviews &amp; live order timeline</span>
                </li>
              </ul>
            </div>

            {/* Right Form Panel */}
            <div className="p-6 sm:p-8 lg:p-10">{children}</div>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
