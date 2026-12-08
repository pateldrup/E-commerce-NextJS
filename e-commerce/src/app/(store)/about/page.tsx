import { RefreshCw, ShieldCheck, ShoppingBag } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";

export default function AboutPage() {
  return (
    <Container className="max-w-4xl space-y-8 py-10 md:py-14">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
        title="About Storefront"
        description="Modern full-stack e-commerce built with Next.js App Router, TypeScript, Tailwind CSS, MongoDB, Auth.js, and Zustand."
      />

      <div className="grid gap-6 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShoppingBag className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Curated Catalog</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Electronics, fashion, and home essentials backed by verified customer reviews.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <RefreshCw className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Seamless Cart Sync</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Shop as a guest and merge your cart automatically when you sign in on any device.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Transparent Tracking</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Follow every order milestone from placement through delivery or return.
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}
