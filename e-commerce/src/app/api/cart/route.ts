import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { zodErrorsToFieldErrors } from "@/lib/action-result";
import { requireUserSession } from "@/lib/auth-helpers";
import { getCart, mergeCart, updateCart } from "@/lib/services/cart.service";

const cartPayloadSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().min(1),
      variant: z.string().default("Default"),
      quantity: z.number().int().min(1),
    })
  ),
  mode: z.enum(["replace", "merge"]).optional(),
});

export async function GET() {
  const authRes = await requireUserSession();
  if (!authRes.ok) {
    return NextResponse.json({ error: authRes.message }, { status: 401 });
  }

  try {
    const items = await getCart(authRes.user.id);
    return NextResponse.json({ items }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch cart." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const authRes = await requireUserSession();
  if (!authRes.ok) {
    return NextResponse.json({ error: authRes.message }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON request body." }, { status: 400 });
  }

  const parsed = cartPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid cart items payload.",
        fieldErrors: zodErrorsToFieldErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  try {
    const items =
      parsed.data.mode === "merge"
        ? await mergeCart(authRes.user.id, parsed.data.items)
        : await updateCart(authRes.user.id, parsed.data.items);
    return NextResponse.json({ items }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to update cart." }, { status: 500 });
  }
}
