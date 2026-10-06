import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { type Product } from "@/data/products";
import { slugify } from "@/lib/catalog-storage";
import { productsApi, type ApiProduct } from "@/lib/api";

export { slugify, CATALOG_STORAGE_KEY, readCatalog } from "@/lib/catalog-storage";

// Map backend ApiProduct to the frontend Product shape
function toProduct(p: ApiProduct): Product {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    price: Number(p.price),
    compareAt: p.compareAt != null ? Number(p.compareAt) : undefined,
    image: p.image,
    images: p.images ?? [p.image],
    badge: p.badge ?? undefined,
    description: p.description,
  };
}

type CatalogValue = {
  ready: boolean;
  products: Product[];
  getBySlug: (slug: string) => Product | undefined;
  getById: (id: string) => Product | undefined;
  addProduct: (input: Omit<Product, "id">) => Promise<Product>;
  updateProduct: (id: string, patch: Partial<Omit<Product, "id">>) => Promise<Product | null>;
  removeProduct: (id: string) => Promise<void>;
  clearAllProducts: () => Promise<void>;
};

const CatalogContext = createContext<CatalogValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);

  // Load all products from the Railway backend on mount
  useEffect(() => {
    let cancelled = false;
    productsApi
      .getAll()
      .then((res) => {
        if (!cancelled) {
          setProducts(res.data.map(toProduct));
          setReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          toast.error("Could not load products", {
            description: "Backend server may be unavailable. Please try again.",
          });
          setReady(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const getBySlug = useCallback(
    (slug: string) => products.find((p) => p.slug === slug),
    [products],
  );

  const getById = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products],
  );

  // Add product - saves to backend first, then updates local state
  const addProduct = useCallback(async (input: Omit<Product, "id">): Promise<Product> => {
    const slug = slugify(input.slug || input.title);

    const createPayload: Omit<ApiProduct, "id"> = {
      slug,
      title: input.title,
      category: input.category,
      price: Number(input.price),
      compareAt: input.compareAt != null ? Number(input.compareAt) : null,
      image: input.image,
      images: input.images && input.images.length > 0 ? input.images : [input.image],
      badge: input.badge != null ? input.badge : null,
      description: input.description,
    };

    try {
      const res = await productsApi.create(createPayload);
      const saved = toProduct(res.data);
      setProducts((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
      toast.success(`"${saved.title}" added to catalog`);
      return saved;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save product to server";
      toast.error("Failed to save product to server", { description: msg });
      throw err;
    }
  }, []);

  // Update product - syncs to backend
  const updateProduct = useCallback(
    async (id: string, patch: Partial<Omit<Product, "id">>): Promise<Product | null> => {
      const apiPatch: Record<string, unknown> = {};
      if (patch.slug !== undefined) apiPatch["slug"] = patch.slug;
      if (patch.title !== undefined) apiPatch["title"] = patch.title;
      if (patch.category !== undefined) apiPatch["category"] = patch.category;
      if (patch.price !== undefined) apiPatch["price"] = Number(patch.price);
      if (patch.image !== undefined) apiPatch["image"] = patch.image;
      if (patch.images !== undefined) apiPatch["images"] = patch.images;
      if (patch.badge !== undefined) apiPatch["badge"] = patch.badge ?? null;
      if (patch.description !== undefined) apiPatch["description"] = patch.description;
      if ("compareAt" in patch) apiPatch["compareAt"] = patch.compareAt != null ? Number(patch.compareAt) : null;

      try {
        const res = await productsApi.update(id, apiPatch as Partial<Omit<ApiProduct, "id">>);
        const saved = toProduct(res.data);
        setProducts((prev) => prev.map((p) => (p.id === id ? saved : p)));
        toast.success("Product updated successfully");
        return saved;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to update product on server";
        toast.error("Failed to update product on server", { description: msg });
        throw err;
      }
    },
    [],
  );

  // Remove product - syncs to backend
  const removeProduct = useCallback(async (id: string): Promise<void> => {
    try {
      await productsApi.remove(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast.success("Product deleted successfully");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete product";
      toast.error("Failed to delete product from server", { description: msg });
      throw err;
    }
  }, []);

  // Clear all (admin action) - removes one by one from backend
  const clearAllProducts = useCallback(async (): Promise<void> => {
    const ids = products.map((p) => p.id);
    try {
      await Promise.all(ids.map((id) => productsApi.remove(id)));
      setProducts([]);
      toast.success("All products removed");
    } catch {
      toast.error("Some products could not be removed from server");
    }
  }, [products]);

  const value = useMemo<CatalogValue>(
    () => ({
      ready,
      products,
      getBySlug,
      getById,
      addProduct,
      updateProduct,
      removeProduct,
      clearAllProducts,
    }),
    [ready, products, getBySlug, getById, addProduct, updateProduct, removeProduct, clearAllProducts],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used within a CatalogProvider");
  return ctx;
}
