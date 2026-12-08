import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { zodErrorsToFieldErrors } from "@/lib/action-result";
import { requireAdminSession } from "@/lib/auth-helpers";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations/product.schema";

function revalidateProductRoutes(id: string) {
  revalidateTag("products", "max");
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${id}`);
  revalidatePath("/categories");
  revalidatePath("/admin/products");
  revalidatePath("/admin");
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    return NextResponse.json(product, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch product." }, { status: 500 });
  }
}

async function handleUpdate(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
  partial: boolean
) {
  const authRes = await requireAdminSession();
  if (!authRes.ok) {
    return NextResponse.json({ error: authRes.message }, { status: authRes.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON request body." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 });
  }

  const candidate = partial
    ? body
    : { variants: [], isActive: true, ...body };

  const schema = partial ? productSchema.partial() : productSchema;
  const parsed = schema.safeParse(candidate);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        fieldErrors: zodErrorsToFieldErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  try {
    const { id } = await context.params;
    const updated = await updateProduct(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    revalidateProductRoutes(id);
    return NextResponse.json(updated, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return handleUpdate(request, context, false);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return handleUpdate(request, context, true);
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authRes = await requireAdminSession();
  if (!authRes.ok) {
    return NextResponse.json({ error: authRes.message }, { status: authRes.status });
  }

  try {
    const { id } = await context.params;
    const res = await deleteProduct(id);
    if (!res.deleted) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    revalidateProductRoutes(id);
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json({ error: "Failed to delete product." }, { status: 500 });
  }
}
