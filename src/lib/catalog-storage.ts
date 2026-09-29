import type { Product } from "@/data/products";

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

// Dummy seed product IDs ("1" through "8") to purge automatically
const DUMMY_IDS = new Set(["1", "2", "3", "4", "5", "6", "7", "8"]);

export function readCatalog(): Product[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CATALOG_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Automatically purge old dummy products from localStorage
    const valid = parsed.filter(
      (item): item is Product => isProduct(item) && !DUMMY_IDS.has(item.id),
    );
    // If dummy items existed, update localStorage immediately to keep it clean
    if (valid.length !== parsed.length) {
      localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(valid));
    }
    return valid;
  } catch {
    return [];
  }
}
