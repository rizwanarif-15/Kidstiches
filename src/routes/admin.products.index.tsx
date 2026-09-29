import { createFileRoute, Link } from "@tanstack/react-router";
import { Pencil, Plus, Search, Sparkles, Tag, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useCatalog } from "@/lib/catalog";
import { pkr, type Product } from "@/data/products";

export const Route = createFileRoute("/admin/products/")({
  component: AdminProductsPage,
  head: () => ({
    meta: [
      { title: "Products — Kids Stitch admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

type CategoryTab = "all" | "girls" | "boys" | "sale" | "unisex";

function isProductInTab(product: Product, tab: CategoryTab): boolean {
  if (tab === "all") return true;
  const cat = (product.category || "").trim().toLowerCase();
  if (tab === "girls") return cat === "girls";
  if (tab === "boys") return cat === "boys";
  if (tab === "unisex") return cat === "unisex";
  if (tab === "sale") {
    return (
      cat === "sale" ||
      product.badge?.trim().toLowerCase() === "sale" ||
      Boolean(product.compareAt && product.compareAt > product.price)
    );
  }
  return true;
}

function AdminProductsPage() {
  const { products, removeProduct, clearAllProducts } = useCatalog();
  const [activeTab, setActiveTab] = useState<CategoryTab>("all");
  const [search, setSearch] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);

  // Tab counts
  const counts = useMemo(() => {
    return {
      all: products.length,
      girls: products.filter((p) => p.category?.toLowerCase() === "girls").length,
      boys: products.filter((p) => p.category?.toLowerCase() === "boys").length,
      sale: products.filter(
        (p) =>
          p.category?.toLowerCase() === "sale" ||
          p.badge?.toLowerCase() === "sale" ||
          Boolean(p.compareAt && p.compareAt > p.price),
      ).length,
      unisex: products.filter((p) => p.category?.toLowerCase() === "unisex").length,
    };
  }, [products]);

  // Filtered by tab and search query
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const inTab = isProductInTab(product, activeTab);
      if (!inTab) return false;
      if (!search.trim()) return true;
      const query = search.trim().toLowerCase();
      return (
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        (product.badge && product.badge.toLowerCase().includes(query))
      );
    });
  }, [products, activeTab, search]);

  const targetCategory =
    activeTab === "all"
      ? undefined
      : activeTab === "sale"
        ? "Sale"
        : activeTab.charAt(0).toUpperCase() + activeTab.slice(1);

  return (
    <div>
      {/* Top Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your store catalog by category. Changes appear on the storefront immediately.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {products.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full font-bold text-destructive hover:bg-destructive/10"
              onClick={() => {
                if (window.confirm("Are you sure you want to delete ALL products from your store? This cannot be undone.")) {
                  clearAllProducts();
                }
              }}
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Delete all products
            </Button>
          )}
          <Button asChild className="rounded-full font-extrabold shadow-sm">
            <Link to="/admin/products/new" search={{ category: targetCategory }}>
              <Plus className="h-4 w-4" />
              Add {targetCategory ? `${targetCategory} Product` : "Product"}
            </Link>
          </Button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-border pb-4">
        <TabButton
          active={activeTab === "all"}
          label="All Products"
          count={counts.all}
          onClick={() => setActiveTab("all")}
        />

        <TabButton
          active={activeTab === "girls"}
          label="Girls"
          count={counts.girls}
          onClick={() => setActiveTab("girls")}
        />

        <TabButton
          active={activeTab === "boys"}
          label="Boys"
          count={counts.boys}
          onClick={() => setActiveTab("boys")}
        />

        <TabButton
          active={activeTab === "sale"}
          label="Sale"
          count={counts.sale}
          isSale
          onClick={() => setActiveTab("sale")}
        />

        {counts.unisex > 0 ? (
          <TabButton
            active={activeTab === "unisex"}
            label="Unisex"
            count={counts.unisex}
            onClick={() => setActiveTab("unisex")}
          />
        ) : null}
      </div>

      {/* Search Bar & Stats */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${activeTab === "all" ? "products" : activeTab} by title, tag...`}
            className="h-10 w-full rounded-full border border-input bg-card pl-9 pr-4 text-xs font-bold text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <p className="text-xs font-bold text-muted-foreground">
          Showing {filteredProducts.length} of {counts[activeTab]} {activeTab} items
        </p>
      </div>

      {/* Products Table */}
      {filteredProducts.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-border bg-card px-6 py-16 text-center card-soft">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
            <Tag className="h-6 w-6" />
          </div>
          <p className="mt-3 text-lg font-extrabold text-foreground">
            {products.length === 0
              ? "No products added yet"
              : search.trim()
                ? `No products match "${search}"`
                : activeTab === "sale"
                  ? "No products currently on sale"
                  : `No products in ${activeTab.toUpperCase()} category`}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {products.length === 0
              ? "All dummy products have been removed. Click below to add your first real product!"
              : search.trim()
                ? "Try adjusting your search query."
                : `Add a new item to populate the ${activeTab} collection.`}
          </p>
          <Button asChild className="mt-5 rounded-full font-extrabold shadow-sm">
            <Link to="/admin/products/new" search={{ category: targetCategory }}>
              <Plus className="mr-1.5 h-4 w-4" />
              Add {targetCategory ? `${targetCategory} Product` : "Product"}
            </Link>
          </Button>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-3xl border border-border bg-card card-soft">
          <table className="w-full min-w-160 text-left text-sm">
            <thead className="border-b border-border text-xs font-extrabold uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Badge</th>
                <th className="px-4 py-3.5 text-right">Price</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredProducts.map((product) => {
                const discount = product.compareAt
                  ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
                  : null;

                const isOnSale =
                  product.category?.toLowerCase() === "sale" ||
                  product.badge?.toLowerCase() === "sale" ||
                  Boolean(discount);

                return (
                  <tr key={product.id} className="transition-colors hover:bg-muted/20">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={product.image}
                          alt=""
                          className="h-14 w-14 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                          <p className="font-extrabold text-foreground">{product.title}</p>
                          <p className="line-clamp-1 max-w-sm text-xs text-muted-foreground">
                            {product.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-foreground">
                        {product.category}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      {product.badge ? (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${
                            product.badge.toLowerCase() === "sale"
                              ? "bg-destructive text-destructive-foreground"
                              : product.badge.toLowerCase() === "new"
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                : "bg-primary/15 text-primary"
                          }`}
                        >
                          {product.badge}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <p className="font-extrabold text-foreground">{pkr(product.price)}</p>
                      {product.compareAt ? (
                        <p className="text-xs text-muted-foreground line-through">
                          {pkr(product.compareAt)}
                          {discount ? (
                            <span className="ml-1.5 font-bold text-destructive">-{discount}%</span>
                          ) : null}
                        </p>
                      ) : null}
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1.5">
                        <Button asChild size="sm" variant="outline" className="rounded-full font-bold">
                          <Link to="/admin/products/$id" params={{ id: product.id }}>
                            <Pencil className="mr-1 h-3.5 w-3.5" />
                            Edit
                          </Link>
                        </Button>
                        {pendingId === product.id ? (
                          <>
                            <Button
                              size="sm"
                              variant="destructive"
                              className="rounded-full font-bold"
                              onClick={() => {
                                removeProduct(product.id);
                                setPendingId(null);
                              }}
                            >
                              Confirm
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="rounded-full font-bold"
                              onClick={() => setPendingId(null)}
                            >
                              Cancel
                            </Button>
                          </>
                        ) : (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="rounded-full font-bold text-destructive hover:bg-destructive/10"
                            onClick={() => setPendingId(product.id)}
                            title="Delete this product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function TabButton({
  active,
  label,
  count,
  isSale,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  isSale?: boolean;
  onClick: () => void;
}) {
  if (isSale) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition-all ${
          active
            ? "bg-destructive text-destructive-foreground shadow-sm"
            : "bg-destructive/10 text-destructive hover:bg-destructive/20"
        }`}
      >
        <Sparkles className="h-3.5 w-3.5" />
        {label} ({count})
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition-all ${
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "bg-muted/70 text-foreground hover:bg-muted"
      }`}
    >
      {label} ({count})
    </button>
  );
}

