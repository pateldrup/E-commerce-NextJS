import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "../src/lib/mongodb";
import { Product } from "../src/models/Product";
import { User } from "../src/models/User";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf-8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

interface RawProduct {
  name: string;
  description: string;
  price: number;
  stock?: number;
  category: string;
  subCategory?: string;
  brand?: string;
  images?: string[];
  variants?: string[];
  rating?: number;
  numReviews?: number;
  isActive?: boolean;
}

async function main() {
  loadEnvLocal();
  await connectToDatabase();

  const dataPath = path.resolve(process.cwd(), "scripts/data/product.json");
  const raw = fs.readFileSync(dataPath, "utf-8");
  const rawProducts: RawProduct[] = JSON.parse(raw);

  await Product.deleteMany({});
  const mappedProducts = rawProducts.map((p) => ({
    name: p.name,
    description: p.description,
    price: Number(p.price),
    stock: typeof p.stock === "number" ? p.stock : 20,
    category: p.category.toLowerCase(),
    subCategory: (p.subCategory || "general").toLowerCase(),
    brand: p.brand || "Generic",
    images: p.images && p.images.length > 0 ? p.images : ["/images/products/home.svg"],
    variants: p.variants && p.variants.length > 0 ? p.variants : ["Standard"],
    rating: typeof p.rating === "number" ? p.rating : 0,
    numReviews: typeof p.numReviews === "number" ? p.numReviews : 0,
    isActive: typeof p.isActive === "boolean" ? p.isActive : true,
  }));

  const insertedProducts = await Product.insertMany(mappedProducts);

  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@12345";
  const userPassword = process.env.SEED_USER_PASSWORD || "User@12345";

  const [adminHash, userHash] = await Promise.all([
    bcrypt.hash(adminPassword, 10),
    bcrypt.hash(userPassword, 10),
  ]);

  await User.findOneAndUpdate(
    { email: "admin@example.com" },
    {
      $set: {
        name: "Store Admin",
        email: "admin@example.com",
        password: adminHash,
        role: "ADMIN",
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  await User.findOneAndUpdate(
    { email: "user@example.com" },
    {
      $set: {
        name: "Test Customer",
        email: "user@example.com",
        password: userHash,
        role: "USER",
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  console.log(
    `Seeded ${insertedProducts.length} products and upserted admin@example.com + user@example.com.`
  );
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
