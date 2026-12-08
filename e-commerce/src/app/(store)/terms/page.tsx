import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";

export default function TermsPage() {
  return (
    <Container className="max-w-4xl space-y-8 py-10 md:py-14">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Terms & Returns" }]}
        title="Terms & Return Policy"
        description="Transparent Cash on Delivery fulfillment, cancellations, and 7-day returns."
      />

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">1. Cash on Delivery Orders</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-muted-foreground">
            All orders are fulfilled on a Cash on Delivery (COD) basis. Final pricing, shipping fees (free at ₹999+), and stock availability are verified on our server at the moment of checkout.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">2. Cancellations &amp; 7-Day Returns</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-muted-foreground">
            You may cancel an order while it is in Pending or Confirmed status. After delivery, return requests can be submitted within 7 days of the delivery date directly from your Order Details page.
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}
