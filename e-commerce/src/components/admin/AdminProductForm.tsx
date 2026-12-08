"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Image as ImageIcon, Plus, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult } from "@/lib/action-result";
import { notifyActionResult } from "@/lib/toast-action";
import { productSchema, type ProductInput } from "@/lib/validations/product.schema";
import type { ProductDTO } from "@/types";

export function AdminProductForm({
  initialProduct,
  submitAction,
  submitLabel,
}: {
  initialProduct?: ProductDTO;
  submitAction: (input: ProductInput) => Promise<ActionResult<ProductDTO>>;
  submitLabel: string;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const [imageDraft, setImageDraft] = useState("");
  const [variantDraft, setVariantDraft] = useState("");

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: initialProduct
      ? {
          name: initialProduct.name,
          description: initialProduct.description,
          price: initialProduct.price,
          stock: initialProduct.stock,
          category: initialProduct.category,
          subCategory: initialProduct.subCategory,
          brand: initialProduct.brand,
          images:
            initialProduct.images.length > 0
              ? initialProduct.images
              : ["/images/products/home.svg"],
          variants: initialProduct.variants,
          isActive: initialProduct.isActive,
        }
      : {
          name: "",
          description: "",
          price: 999,
          stock: 10,
          category: "electronics",
          subCategory: "mobile",
          brand: "",
          images: ["/images/products/home.svg"],
          variants: ["Standard"],
          isActive: true,
        },
  });

  const images = useWatch({ control, name: "images" });
  const variants = useWatch({ control, name: "variants" });

  function handleAddImage() {
    const trimmed = imageDraft.trim();
    if (!trimmed) return;
    if (!images.includes(trimmed)) {
      setValue("images", [...images, trimmed], { shouldValidate: true });
    }
    setImageDraft("");
  }

  function handleRemoveImage(idx: number) {
    setValue(
      "images",
      images.filter((_, i) => i !== idx),
      { shouldValidate: true }
    );
  }

  function handleAddVariant() {
    const trimmed = variantDraft.trim();
    if (!trimmed) return;
    if (!variants.includes(trimmed)) {
      setValue("variants", [...variants, trimmed], { shouldValidate: true });
    }
    setVariantDraft("");
  }

  function handleRemoveVariant(idx: number) {
    setValue(
      "variants",
      variants.filter((_, i) => i !== idx),
      { shouldValidate: true }
    );
  }

  async function onSubmit(values: ProductInput) {
    setServerError(null);
    const res = notifyActionResult(await submitAction(values));

    if (!res.success) {
      setServerError(res.message);
      if (res.fieldErrors) {
        for (const [field, messages] of Object.entries(res.fieldErrors)) {
          if (messages[0] && field in values) {
            setError(field as keyof ProductInput, { message: messages[0] });
          }
        }
      }
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-4xl space-y-6 pb-8">
      {serverError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Section 1: Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>Title, brand, department taxonomy, and description.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="prod-name">Product Name</Label>
              <Input
                id="prod-name"
                type="text"
                {...register("name")}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "prod-name-error" : undefined}
              />
              {errors.name && (
                <p id="prod-name-error" role="alert" className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-brand">Brand</Label>
              <Input
                id="prod-brand"
                type="text"
                {...register("brand")}
                aria-invalid={Boolean(errors.brand)}
                aria-describedby={errors.brand ? "prod-brand-error" : undefined}
              />
              {errors.brand && (
                <p id="prod-brand-error" role="alert" className="text-xs text-destructive">
                  {errors.brand.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="prod-category">Category</Label>
              <Input
                id="prod-category"
                type="text"
                {...register("category")}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? "prod-category-error" : undefined}
              />
              {errors.category && (
                <p id="prod-category-error" role="alert" className="text-xs text-destructive">
                  {errors.category.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-subCategory">Subcategory</Label>
              <Input
                id="prod-subCategory"
                type="text"
                {...register("subCategory")}
                aria-invalid={Boolean(errors.subCategory)}
                aria-describedby={errors.subCategory ? "prod-subCategory-error" : undefined}
              />
              {errors.subCategory && (
                <p id="prod-subCategory-error" role="alert" className="text-xs text-destructive">
                  {errors.subCategory.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-description">Description</Label>
            <Textarea
              id="prod-description"
              rows={4}
              {...register("description")}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? "prod-description-error" : undefined}
            />
            {errors.description && (
              <p id="prod-description-error" role="alert" className="text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Pricing & Stock */}
      <Card>
        <CardHeader>
          <CardTitle>Pricing &amp; Inventory</CardTitle>
          <CardDescription>Unit price in INR and current warehouse stock.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="prod-price">Price (INR)</Label>
            <Input
              id="prod-price"
              type="number"
              min={1}
              {...register("price", { valueAsNumber: true })}
              aria-invalid={Boolean(errors.price)}
              aria-describedby={errors.price ? "prod-price-error" : undefined}
            />
            {errors.price && (
              <p id="prod-price-error" role="alert" className="text-xs text-destructive">
                {errors.price.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-stock">Available Stock</Label>
            <Input
              id="prod-stock"
              type="number"
              min={0}
              {...register("stock", { valueAsNumber: true })}
              aria-invalid={Boolean(errors.stock)}
              aria-describedby={errors.stock ? "prod-stock-error" : undefined}
            />
            {errors.stock && (
              <p id="prod-stock-error" role="alert" className="text-xs text-destructive">
                {errors.stock.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Section 3: Images with URL Previews */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Product Images</span>
          </CardTitle>
          <CardDescription>Add local or HTTPS image URLs with live previews.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Label htmlFor="prod-image-draft" className="sr-only">
              Image URL
            </Label>
            <Input
              id="prod-image-draft"
              type="text"
              value={imageDraft}
              onChange={(e) => setImageDraft(e.target.value)}
              aria-invalid={Boolean(errors.images)}
              aria-describedby={errors.images ? "prod-images-error" : undefined}
              placeholder="/images/products/mobile.svg or https://..."
            />
            <Button type="button" variant="outline" onClick={handleAddImage} className="gap-1.5">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add URL</span>
            </Button>
          </div>
          {errors.images && (
            <p id="prod-images-error" role="alert" className="text-xs text-destructive">
              {errors.images.message}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-2.5"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-card">
                  <Image
                    src={url}
                    alt={`Preview ${idx + 1}`}
                    fill
                    sizes="48px"
                    unoptimized
                    className="object-cover"
                  />
                </div>
                <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                  {url}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemoveImage(idx)}
                  aria-label={`Remove image ${idx + 1}`}
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Section 4: Variants & Visibility */}
      <Card>
        <CardHeader>
          <CardTitle>Variants &amp; Visibility</CardTitle>
          <CardDescription>Configure selectable options and storefront status.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-3">
            <Label htmlFor="prod-variant-draft">Variants</Label>
            <div className="flex gap-2">
              <Input
                id="prod-variant-draft"
                type="text"
                value={variantDraft}
                onChange={(e) => setVariantDraft(e.target.value)}
                placeholder="e.g. 128GB Black, Size M"
              />
              <Button type="button" variant="outline" onClick={handleAddVariant} className="gap-1.5">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add</span>
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {variants.map((variant, idx) => (
                <Badge key={`${variant}-${idx}`} variant="secondary" className="gap-1.5 py-1 pl-3 pr-1.5">
                  <span>{variant}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveVariant(idx)}
                    aria-label={`Remove variant ${variant}`}
                    className="cursor-pointer rounded-full p-0.5 hover:bg-background"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <label
            htmlFor="prod-isActive"
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-muted/40 p-3.5"
          >
            <input
              id="prod-isActive"
              type="checkbox"
              {...register("isActive")}
              className="h-4 w-4 rounded border-input accent-primary"
            />
            <div>
              <p className="text-sm font-semibold text-foreground">
                Active on Storefront
              </p>
              <p className="text-xs text-muted-foreground">
                Inactive products stay hidden from shoppers while preserving past order history.
              </p>
            </div>
          </label>
        </CardContent>
      </Card>

      {/* Sticky Bottom Save Bar */}
      <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card/95 p-4 shadow-[var(--shadow-elevated)] backdrop-blur-md">
        <p className="text-xs text-muted-foreground">
          Changes revalidate storefront ISR caches immediately upon save.
        </p>
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/products")}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting} className="gap-2">
            {isSubmitting && <Spinner size="sm" className="text-primary-foreground" />}
            <span>{isSubmitting ? "Saving..." : submitLabel}</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
