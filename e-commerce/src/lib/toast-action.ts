"use client";

import { toast } from "sonner";
import type { ActionResult } from "@/lib/action-result";

/** Shows a Sonner success or error toast for a Server Action result. */
export function notifyActionResult<T>(res: ActionResult<T>): ActionResult<T> {
  if (res.success) {
    if (res.message) toast.success(res.message);
  } else {
    toast.error(res.message || "Something went wrong.");
  }
  return res;
}
