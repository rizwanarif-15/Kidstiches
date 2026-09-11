import { createFileRoute, Link } from "@tanstack/react-router";
import { ProductForm } from "@/components/ProductForm";
import { useCatalog } from "@/lib/catalog";

export const Route = createFileRoute("/admin/products/$id")({
  component: AdminEditProductPage,
  head: () => ({
    meta: [
      { title: "Edit product — Kids Stitch admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function AdminEditProductPage() {
  const { id } = Route.useParams();
  const { getById, ready } = useCatalog();
  const product = getById(id);

  if (!ready) {
    return <p className="text-sm font-bold text-muted-foreground">Loading product…</p>;
  }

  if (!product) {
    return (
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">Product not found</h1>
        <Link to="/admin/products" className="mt-4 inline-block font-bold text-primary underline">
          Back to products
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link to="/admin/products" className="text-sm font-bold text-primary underline underline-offset-4">
        Back to products
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold text-foreground">Edit product</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Title, description, price and image updates go live on the website.
      </p>
      <div className="mt-6">
        <ProductForm product={product} />
      </div>
    </div>
  );
}
