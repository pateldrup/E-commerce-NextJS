import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import type { ProductInput } from "@/lib/validations/product.schema";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import type { CategorySummary, PaginatedResult, ProductDTO } from "@/types";

export interface ListProductsParams {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  onlyActive?: boolean;
}

type ProductLike = {
  _id: unknown;
  name?: string;
  description?: string;
  price?: number;
  stock?: number;
  category?: string;
  subCategory?: string;
  brand?: string;
  images?: string[];
  variants?: string[];
  rating?: number;
  numReviews?: number;
  isActive?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
  toObject?: () => Record<string, unknown>;
};

export function serializeProduct(doc: ProductLike): ProductDTO {
  const plain = (typeof doc.toObject === "function" ? doc.toObject() : doc) as ProductLike;
  return {
    id: String(plain._id),
    name: String(plain.name ?? ""),
    description: String(plain.description ?? ""),
    price: Number(plain.price ?? 0),
    stock: Number(plain.stock ?? 0),
    category: String(plain.category ?? ""),
    subCategory: String(plain.subCategory ?? ""),
    brand: String(plain.brand ?? ""),
    images: Array.isArray(plain.images) ? plain.images.map(String) : [],
    variants: Array.isArray(plain.variants) ? plain.variants.map(String) : [],
    rating: Number(plain.rating ?? 0),
    numReviews: Number(plain.numReviews ?? 0),
    isActive: Boolean(plain.isActive ?? true),
    createdAt: plain.createdAt ? new Date(plain.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: plain.updatedAt ? new Date(plain.updatedAt).toISOString() : new Date().toISOString(),
  };
}

export async function listProducts(
  params: ListProductsParams = {}
): Promise<PaginatedResult<ProductDTO>> {
  await connectToDatabase();

  const {
    search,
    category,
    subCategory,
    brand,
    minPrice,
    maxPrice,
    sort = "newest",
    page = 1,
    limit = 9,
    onlyActive = true,
  } = params;

  const filter: Record<string, unknown> = {};
  if (onlyActive) {
    filter.isActive = true;
  }
  if (category) {
    filter.category = category.toLowerCase();
  }
  if (subCategory) {
    filter.subCategory = subCategory.toLowerCase();
  }
  if (brand) {
    filter.brand = { $regex: `^${brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" };
  }
  if (typeof minPrice === "number" || typeof maxPrice === "number") {
    const priceFilter: Record<string, number> = {};
    if (typeof minPrice === "number" && !Number.isNaN(minPrice)) priceFilter.$gte = minPrice;
    if (typeof maxPrice === "number" && !Number.isNaN(maxPrice)) priceFilter.$lte = maxPrice;
    if (Object.keys(priceFilter).length > 0) filter.price = priceFilter;
  }
  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [
      { name: regex },
      { brand: regex },
      { category: regex },
      { subCategory: regex },
      { description: regex },
    ];
  }

  let sortSpec: Record<string, 1 | -1> = { createdAt: -1 };
  if (sort === "price_asc") sortSpec = { price: 1, createdAt: -1 };
  else if (sort === "price_desc") sortSpec = { price: -1, createdAt: -1 };
  else if (sort === "rating") sortSpec = { rating: -1, numReviews: -1, createdAt: -1 };

  const safeLimit = Math.min(Math.max(1, limit), 50);
  const safePage = Math.max(1, page);
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sortSpec).skip(skip).limit(safeLimit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    items: docs.map((d) => serializeProduct(d)),
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getProductById(
  id: string,
  options: { includeInactive?: boolean } = {}
): Promise<ProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  await connectToDatabase();
  const query: Record<string, unknown> = { _id: id };
  if (!options.includeInactive) {
    query.isActive = true;
  }
  const doc = await Product.findOne(query).lean();
  if (!doc) return null;
  return serializeProduct(doc);
}

export async function getProductsByIds(ids: string[]): Promise<ProductDTO[]> {
  const validIds = ids.filter((id) => mongoose.Types.ObjectId.isValid(id));
  if (validIds.length === 0) return [];
  await connectToDatabase();
  const docs = await Product.find({ _id: { $in: validIds }, isActive: true }).lean();
  return docs.map((d) => serializeProduct(d));
}

export async function getRelatedProducts(
  product: ProductDTO,
  limit = 4
): Promise<ProductDTO[]> {
  await connectToDatabase();
  const docs = await Product.find({
    _id: { $ne: new mongoose.Types.ObjectId(product.id) },
    isActive: true,
    category: product.category.toLowerCase(),
  })
    .sort({ rating: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  return docs.map((d) => serializeProduct(d));
}

export async function getFeaturedProducts(limit = 4): Promise<ProductDTO[]> {
  await connectToDatabase();
  const docs = await Product.find({ isActive: true })
    .sort({ rating: -1, numReviews: -1, stock: -1 })
    .limit(limit)
    .lean();
  return docs.map((d) => serializeProduct(d));
}

export async function getNewArrivals(limit = 4): Promise<ProductDTO[]> {
  await connectToDatabase();
  const docs = await Product.find({ isActive: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  return docs.map((d) => serializeProduct(d));
}

export async function getCategoriesSummary(): Promise<CategorySummary[]> {
  await connectToDatabase();
  const rows = await Product.aggregate<{
    _id: { category: string; subCategory: string };
    count: number;
  }>([
    { $match: { isActive: true } },
    {
      $group: {
        _id: { category: "$category", subCategory: "$subCategory" },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.category": 1, "_id.subCategory": 1 } },
  ]);

  const map = new Map<string, CategorySummary>();
  for (const row of rows) {
    const cat = row._id.category;
    const sub = row._id.subCategory;
    if (!map.has(cat)) {
      map.set(cat, { category: cat, count: 0, subCategories: [] });
    }
    const entry = map.get(cat)!;
    entry.count += row.count;
    if (sub) {
      entry.subCategories.push({ name: sub, count: row.count });
    }
  }
  return Array.from(map.values());
}

export async function getFilterOptions() {
  await connectToDatabase();
  const [categoriesSummary, brands] = await Promise.all([
    getCategoriesSummary(),
    Product.distinct("brand", { isActive: true }),
  ]);

  return {
    categories: categoriesSummary,
    brands: (brands as string[]).filter(Boolean).sort((a, b) => a.localeCompare(b)),
  };
}

export async function getStaticProductIds(limit = 10): Promise<string[]> {
  await connectToDatabase();
  const docs = await Product.find({ isActive: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select("_id")
    .lean();
  return docs.map((d) => String(d._id));
}

export async function createProduct(input: ProductInput): Promise<ProductDTO> {
  await connectToDatabase();
  const created = await Product.create({
    ...input,
    category: input.category.toLowerCase(),
    subCategory: input.subCategory.toLowerCase(),
  });
  return serializeProduct(created);
}

export async function updateProduct(
  id: string,
  input: Partial<ProductInput>
): Promise<ProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();

  const updateData: Record<string, unknown> = { ...input };
  if (typeof input.category === "string") {
    updateData.category = input.category.toLowerCase();
  }
  if (typeof input.subCategory === "string") {
    updateData.subCategory = input.subCategory.toLowerCase();
  }

  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: updateData },
    { returnDocument: "after", runValidators: true }
  ).lean();

  if (!updated) return null;
  return serializeProduct(updated);
}

export async function deleteProduct(
  id: string
): Promise<{ deleted: boolean; softDeleted: boolean }> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { deleted: false, softDeleted: false };
  }
  await connectToDatabase();
  const hasOrders = await Order.exists({ "items.product": new mongoose.Types.ObjectId(id) });

  if (hasOrders) {
    const res = await Product.findByIdAndUpdate(id, { $set: { isActive: false } });
    return { deleted: Boolean(res), softDeleted: true };
  }

  const res = await Product.findByIdAndDelete(id);
  return { deleted: Boolean(res), softDeleted: false };
}
