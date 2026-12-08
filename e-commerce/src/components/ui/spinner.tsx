import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Spinner({
  size = "md",
  label = "Loading...",
  className,
}: {
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}) {
  const sizeClass =
    size === "sm" ? "h-4 w-4" : size === "lg" ? "h-7 w-7" : "h-5 w-5";

  return (
    <span role="status" className={cn("inline-flex items-center gap-2", className)}>
      <Loader2 className={cn("animate-spin text-primary", sizeClass)} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
