import { createFileRoute, Link } from "@tanstack/react-router";
import { ProductForm } from "@/components/ProductForm";

export const Route = createFileRoute("/admin/products/new")({
  validateSearch: (search: Record<string, unknown>) => ({
    category: typeof search["category"] === "string" ? search["category"] : undefined,
  }),
  component: AdminNewProductPage,
  head: () => ({
    meta: [
      { title: "Add product — Kids Stitch admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function AdminNewProductPage() {
  const { category } = Route.useSearch();

  return (
    <div>
      <Link to="/admin/products" className="text-sm font-bold text-primary underline underline-offset-4">
        Back to products
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold text-foreground">
        Add {category ? `${category} Product` : "Product"}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        New items appear on the homepage and can be opened from the shop.
      </p>
      <div className="mt-6">
        <ProductForm defaultCategory={category} />
      </div>
    </div>
  );
}
