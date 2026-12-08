"use client";

import { AlertCircle } from "lucide-react";
import { useState, useTransition } from "react";
import { cancelOrderAction, requestReturnAction } from "@/actions/order.actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { getAllowedTransitions, type OrderStatus } from "@/lib/order-status";
import { notifyActionResult } from "@/lib/toast-action";

export function OrderActionsClient({
  orderId,
  status,
  deliveredAt,
}: {
  orderId: string;
  status: OrderStatus;
  deliveredAt?: string;
}) {
  const allowed = getAllowedTransitions(status, "USER", { deliveredAt });
  const [activeAction, setActiveAction] = useState<"CANCELLED" | "RETURN_REQUESTED" | null>(
    null
  );
  const [reason, setReason] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (allowed.length === 0) {
    return null;
  }

  function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!activeAction) return;
    setErrorMsg(null);

    startTransition(async () => {
      const res = notifyActionResult(
        activeAction === "CANCELLED"
          ? await cancelOrderAction(orderId, reason)
          : await requestReturnAction(orderId, reason)
      );

      if (!res.success) {
        setErrorMsg(res.message);
        return;
      }

      setActiveAction(null);
      setReason("");
    });
  }

  return (
    <>
      <div className="flex flex-wrap gap-3">
        {allowed.map((rule) => (
          <Button
            key={rule.to}
            type="button"
            variant={rule.to === "CANCELLED" ? "destructive" : "outline"}
            onClick={() => {
              setActiveAction(rule.to as "CANCELLED" | "RETURN_REQUESTED");
              setReason("");
              setErrorMsg(null);
            }}
          >
            {rule.label}
          </Button>
        ))}
      </div>

      <Dialog
        open={Boolean(activeAction)}
        onOpenChange={(open) => {
          if (!open && !isPending) setActiveAction(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {activeAction === "CANCELLED"
                ? "Confirm Order Cancellation"
                : "Request Order Return"}
            </DialogTitle>
            <DialogDescription>
              {activeAction === "CANCELLED"
                ? "Cancelled orders immediately restore inventory. Please share a brief reason."
                : "Returns can be requested within 7 days of delivery. Tell us why you'd like to return this order."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirm} className="space-y-4">
            {errorMsg && (
              <div
                id="order-action-feedback"
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="order-action-reason">Reason (required)</Label>
              <Textarea
                id="order-action-reason"
                rows={3}
                required
                minLength={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                aria-invalid={Boolean(errorMsg)}
                aria-describedby={errorMsg ? "order-action-feedback" : undefined}
                placeholder={
                  activeAction === "CANCELLED"
                    ? "Ordered by mistake, found a better option, etc."
                    : "Item damaged, wrong size, defective, etc."
                }
              />
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={isPending}>
                  Keep Order
                </Button>
              </DialogClose>
              <Button
                type="submit"
                variant={activeAction === "CANCELLED" ? "destructive" : "default"}
                disabled={isPending}
                className="gap-2"
              >
                {isPending && <Spinner size="sm" className="text-current" />}
                <span>
                  {isPending
                    ? "Submitting..."
                    : activeAction === "CANCELLED"
                    ? "Confirm Cancel"
                    : "Submit Return Request"}
                </span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
