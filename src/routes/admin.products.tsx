import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/products")({
  component: AdminProductsLayout,
  head: () => ({
    meta: [
      { title: "Products — Kids Stitch admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function AdminProductsLayout() {
  return <Outlet />;
}
