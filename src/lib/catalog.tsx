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
import { CATALOG_STORAGE_KEY, readCatalog, slugify } from "@/lib/catalog-storage";

export { slugify, readCatalog, CATALOG_STORAGE_KEY };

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

function persistCatalog(products: Product[]) {
  // Try to save; if quota is exceeded, progressively strip images from
  // older products until the payload fits, then warn the user.
  const tryPersist = (items: Product[]): boolean => {
    try {
      localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(items));
      return true;
    } catch {
      return false;
    }
  };

  if (tryPersist(products)) return;

  // Quota exceeded — strip extra images from oldest products first
  const stripped = products.map((p) => ({ ...p }));
  for (let i = stripped.length - 1; i >= 0; i--) {
    const p = stripped[i];
    if (p && p.images && p.images.length > 1) {
      stripped[i] = { ...p, images: [p.image], };
      if (tryPersist(stripped)) {
        toast.warning("Storage almost full", {
          description: "Some extra product images were removed to free space. Use smaller photos.",
        });
        return;
      }
    }
  }

  // Last resort: save without any images
  toast.error("Could not save catalog — storage is full", {
    description: "Please delete some products or use smaller (under 200 KB) images.",
  });
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    setProducts(readCatalog());
    setReady(true);
  }, []);

  // Cross-tab sync: if another tab changes localStorage, reload
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== CATALOG_STORAGE_KEY || event.newValue == null) return;
      setProducts(readCatalog());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const getBySlug = useCallback(
    (slug: string) => products.find((product) => product.slug === slug),
    [products],
  );

  const getById = useCallback(
    (id: string) => products.find((product) => product.id === id),
    [products],
  );

  const addProduct = useCallback((input: Omit<Product, "id">) => {
    const product: Product = { ...input, id: crypto.randomUUID() };
    setProducts((prev) => {
      const next = [product, ...prev];
      persistCatalog(next);
      return next;
    });
    return product;
  }, []);

  const updateProduct = useCallback((id: string, patch: Partial<Omit<Product, "id">>) => {
    let updated: Product | null = null;
    setProducts((prev) => {
      const next = prev.map((product) => {
        if (product.id !== id) return product;
        updated = { ...product, ...patch, id: product.id };
        return updated;
      });
      persistCatalog(next);
      return next;
    });
    return updated;
  }, []);

  const removeProduct = useCallback((id: string) => {
    setProducts((prev) => {
      const next = prev.filter((product) => product.id !== id);
      persistCatalog(next);
      return next;
    });
  }, []);

  const clearAllProducts = useCallback(() => {
    setProducts([]);
    persistCatalog([]);
    toast.success("All products removed from store");
  }, []);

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
