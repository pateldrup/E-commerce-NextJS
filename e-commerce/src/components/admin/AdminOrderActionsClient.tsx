"use client";

import { AlertCircle } from "lucide-react";
import { useState, useTransition } from "react";
import { adminUpdateOrderStatusAction } from "@/actions/order.actions";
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
import {
  getAllowedTransitions,
  type OrderStatus,
} from "@/lib/order-status";
import { notifyActionResult } from "@/lib/toast-action";
import { cn } from "@/lib/utils";

const REASON_MODAL_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "REJECTED",
  "CANCELLED",
  "RETURNED",
  "RETURN_REJECTED",
]);

function getButtonStyle(to: OrderStatus): {
  variant: "default" | "destructive" | "outline";
  className?: string;
} {
  if (to === "REJECTED" || to === "CANCELLED" || to === "RETURN_REJECTED") {
    return { variant: "destructive" };
  }
  if (to === "SHIPPED") {
    return {
      variant: "default",
      className: "bg-blue-600 text-white hover:bg-blue-700",
    };
  }
  if (to === "DELIVERED" || to === "RETURNED") {
    return {
      variant: "default",
      className: "bg-emerald-600 text-white hover:bg-emerald-700",
    };
  }
  return { variant: "default" };
}

export function AdminOrderActionsClient({
  orderId,
  status,
}: {
  orderId: string;
  status: OrderStatus;
}) {
  const allowed = getAllowedTransitions(status, "ADMIN");
  const [confirmingStatus, setConfirmingStatus] = useState<OrderStatus | null>(null);
  const [reason, setReason] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submitTransition(targetStatus: OrderStatus, note?: string) {
    setErrorMsg(null);
    startTransition(async () => {
      const res = notifyActionResult(
        await adminUpdateOrderStatusAction(orderId, targetStatus, note)
      );
      if (!res.success) {
        setErrorMsg(res.message);
        return;
      }
      setConfirmingStatus(null);
      setReason("");
    });
  }

  function handleActionClick(toStatus: OrderStatus) {
    setErrorMsg(null);
    if (REASON_MODAL_STATUSES.has(toStatus)) {
      setConfirmingStatus(toStatus);
      setReason("");
    } else {
      submitTransition(toStatus);
    }
  }

  function handleConfirmSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmingStatus) return;
    if (reason.trim().length < 3) {
      setErrorMsg("Please enter a brief reason (at least 3 characters).");
      return;
    }
    submitTransition(confirmingStatus, reason.trim());
  }

  if (allowed.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        This order is in a terminal status. No further transitions are available.
      </p>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        {allowed.map((rule) => {
          const style = getButtonStyle(rule.to);
          return (
            <Button
              key={rule.to}
              type="button"
              variant={style.variant}
              disabled={isPending}
              onClick={() => handleActionClick(rule.to)}
              className={cn("w-full justify-center gap-2", style.className)}
            >
              {isPending && !confirmingStatus && (
                <Spinner size="sm" className="text-current" />
              )}
              <span>{rule.label}</span>
            </Button>
          );
        })}
      </div>

      <Dialog
        open={Boolean(confirmingStatus)}
        onOpenChange={(open) => {
          if (!open && !isPending) setConfirmingStatus(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Confirm status change to {confirmingStatus}
            </DialogTitle>
            <DialogDescription>
              This transition will be recorded in the order&apos;s audit timeline.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirmSubmit} className="space-y-4">
            {errorMsg && (
              <div
                id="admin-order-feedback"
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="admin-order-reason">Reason / Audit Note (required)</Label>
              <Textarea
                id="admin-order-reason"
                rows={3}
                required
                minLength={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                aria-invalid={Boolean(errorMsg)}
                aria-describedby={errorMsg ? "admin-order-feedback" : undefined}
                placeholder="Enter reason for this status change..."
              />
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={isPending}>
                  Cancel
                </Button>
              </DialogClose>
              <Button
                type="submit"
                variant={
                  confirmingStatus === "RETURNED" ? "default" : "destructive"
                }
                disabled={isPending}
                className="gap-2"
              >
                {isPending && <Spinner size="sm" className="text-current" />}
                <span>{isPending ? "Updating..." : "Confirm Update"}</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
