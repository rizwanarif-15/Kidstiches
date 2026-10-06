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
  addProduct: (input: Omit<Product, "id">) => Product;
  updateProduct: (id: string, patch: Partial<Omit<Product, "id">>) => Product | null;
  removeProduct: (id: string) => void;
  clearAllProducts: () => void;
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

  // Add product — sends to backend and updates local state immediately
  const addProduct = useCallback((input: Omit<Product, "id">) => {
    const slug = slugify(input.slug || input.title);
    const optimistic: Product = { ...input, id: `temp-${Date.now()}`, slug };

    // Optimistic add
    setProducts((prev) => [optimistic, ...prev]);

    const createPayload: Omit<ApiProduct, "id"> = {
      slug,
      title: input.title,
      category: input.category,
      price: Number(input.price),
      compareAt: input.compareAt != null ? Number(input.compareAt) : null,
      image: input.image,
      images: input.images ?? [input.image],
      badge: input.badge != null ? input.badge : null,
      description: input.description,
    };

    productsApi
      .create(createPayload)
      .then((res) => {
        const saved = toProduct(res.data);
        // Replace optimistic entry with real server response
        setProducts((prev) =>
          prev.map((p) => (p.id === optimistic.id ? saved : p)),
        );
        toast.success(`"${saved.title}" added to catalog`);
      })
      .catch(() => {
        // Rollback optimistic on failure
        setProducts((prev) => prev.filter((p) => p.id !== optimistic.id));
        toast.error("Failed to save product to server");
      });

    return optimistic;
  }, []);

  // Update product — syncs to backend
  const updateProduct = useCallback(
    (id: string, patch: Partial<Omit<Product, "id">>) => {
      let updated: Product | null = null;
      setProducts((prev) => {
        const next = prev.map((p) => {
          if (p.id !== id) return p;
          updated = { ...p, ...patch, id: p.id };
          return updated;
        });
        return next;
      });

      // Build a clean patch with only defined fields (strict TS exactOptionalPropertyTypes)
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

      productsApi.update(id, apiPatch as Partial<Omit<ApiProduct, "id">>).catch(() => {
        toast.error("Failed to update product on server");
      });

      return updated;
    },
    [],
  );

  // Remove product — syncs to backend
  const removeProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    productsApi.remove(id).catch(() => {
      toast.error("Failed to delete product from server");
    });
  }, []);

  // Clear all (admin action) — removes one by one from backend
  const clearAllProducts = useCallback(() => {
    const ids = products.map((p) => p.id);
    setProducts([]);
    Promise.all(ids.map((id) => productsApi.remove(id))).catch(() => {
      toast.error("Some products could not be removed from server");
    });
    toast.success("All products removed");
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
  if (!ctx) throw new Error("useCatalog must be used within CatalogProvider");
  return ctx;
}