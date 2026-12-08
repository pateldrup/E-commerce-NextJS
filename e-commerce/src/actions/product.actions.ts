"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import {
  actionError,
  actionSuccess,
  zodErrorsToFieldErrors,
  type ActionResult,
} from "@/lib/action-result";
import { requireAdminSession } from "@/lib/auth-helpers";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import { productSchema, type ProductInput } from "@/lib/validations/product.schema";
import type { ProductDTO } from "@/types";

function revalidateProductPages(productId?: string) {
  revalidateTag("products", "max");
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  if (productId) {
    revalidatePath(`/products/${productId}`);
    revalidatePath(`/admin/products/${productId}/edit`);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/products");
}

export async function createProductAction(
  input: ProductInput
): Promise<ActionResult<ProductDTO>> {
  const authRes = await requireAdminSession();
  if (!authRes.ok) {
    return actionError(authRes.message);
  }

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return actionError(
      "Please fix the validation errors.",
      zodErrorsToFieldErrors(parsed.error)
    );
  }

  try {
    const created = await createProduct(parsed.data);
    revalidateProductPages(created.id);
    return actionSuccess("Product created successfully.", created);
  } catch {
    return actionError("Unable to create product.");
  }
}

export async function updateProductAction(
  productId: string,
  input: ProductInput
): Promise<ActionResult<ProductDTO>> {
  const authRes = await requireAdminSession();
  if (!authRes.ok) {
    return actionError(authRes.message);
  }

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return actionError(
      "Please fix the validation errors.",
      zodErrorsToFieldErrors(parsed.error)
    );
  }

  try {
    const updated = await updateProduct(productId, parsed.data);
    if (!updated) {
      return actionError("Product not found.");
    }
    revalidateProductPages(updated.id);
    return actionSuccess("Product updated successfully.", updated);
  } catch {
    return actionError("Unable to update product.");
  }
}

export async function deleteProductAction(productId: string): Promise<ActionResult> {
  const authRes = await requireAdminSession();
  if (!authRes.ok) {
    return actionError(authRes.message);
  }

  try {
    const res = await deleteProduct(productId);
    if (!res.deleted) {
      return actionError("Product not found.");
    }
    revalidateProductPages(productId);
    return actionSuccess(
      res.softDeleted
        ? "Product deactivated (preserved for existing orders)."
        : "Product deleted permanently."
    );
  } catch {
    return actionError("Unable to delete product.");
  }
}
