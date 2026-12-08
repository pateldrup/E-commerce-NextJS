import { Compass } from "lucide-react";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";

export default function GlobalNotFound() {
  return (
    <Container className="py-16 md:py-24">
      <EmptyState
        icon={<Compass className="h-6 w-6 text-primary" aria-hidden="true" />}
        title="404 — Page Not Found"
        description="We couldn't find the page you were looking for. Explore our storefront or return home."
        actionHref="/"
        actionLabel="Back to Home"
      />
    </Container>
  );
}
