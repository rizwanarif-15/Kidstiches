import { products as seedProducts, type Product } from "@/data/products";

export const CATALOG_STORAGE_KEY = "kidsstitch-catalog";

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function isProduct(value: unknown): value is Product {
  if (!value || typeof value !== "object") return false;
  const product = value as Product;
  return (
    typeof product.id === "string" &&
    typeof product.slug === "string" &&
    typeof product.title === "string" &&
    typeof product.category === "string" &&
    typeof product.price === "number" &&
    typeof product.image === "string" &&
    typeof product.description === "string"
  );
}

export function readCatalog(): Product[] {
  if (typeof window === "undefined") return seedProducts;
  try {
    const raw = localStorage.getItem(CATALOG_STORAGE_KEY);
    if (!raw) return seedProducts;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return seedProducts;
    const products = parsed.filter(isProduct);
    return products.length > 0 ? products : seedProducts;
  } catch {
    return seedProducts;
  }
}
