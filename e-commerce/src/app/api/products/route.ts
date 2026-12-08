import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { zodErrorsToFieldErrors } from "@/lib/action-result";
import { requireAdminSession } from "@/lib/auth-helpers";
import { createProduct, listProducts } from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations/product.schema";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");

    const data = await listProducts({
      search: searchParams.get("search") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      subCategory: searchParams.get("subCategory") ?? undefined,
      brand: searchParams.get("brand") ?? undefined,
      minPrice: minPriceParam ? Number(minPriceParam) : undefined,
      maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
      sort: searchParams.get("sort") ?? undefined,
      page: Number(searchParams.get("page") ?? "1") || 1,
      limit: Number(searchParams.get("limit") ?? "12") || 12,
      onlyActive: true,
    });

    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch products." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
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

  const candidate = {
    variants: [],
    isActive: true,
    ...body,
  };

  const parsed = productSchema.safeParse(candidate);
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
    const product = await createProduct(parsed.data);
    revalidateTag("products", "max");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin/products");
    revalidatePath("/admin");
    return NextResponse.json(product, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}
