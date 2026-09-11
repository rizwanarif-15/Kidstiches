import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ORDER_STATUSES, STATUS_LABEL, customerName, useOrders, type OrderStatus } from "@/lib/orders";
import { pkr } from "@/data/products";

export const Route = createFileRoute("/admin/orders")({
  component: AdminOrdersPage,
  head: () => ({
    meta: [
      { title: "Orders — Kids Stitch admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function AdminOrdersPage() {
  const { orders, newCount, processingCount, setStatus, markAllSeen } = useOrders();
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const visible = filter === "all" ? orders : orders.filter((order) => order.status === filter);

  useEffect(() => {
    markAllSeen();
  }, [markAllSeen]);

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-foreground">Orders</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        COD checkouts from the store land here. {orders.length} total · {newCount} new ·{" "}
        {processingCount} processing.
      </p>

      {orders.length > 0 ? (
        <div className="mt-5 flex flex-wrap gap-2">
          <FilterChip
            active={filter === "all"}
            label={`All (${orders.length})`}
            onClick={() => setFilter("all")}
          />
          {ORDER_STATUSES.map((status) => {
            const count = orders.filter((order) => order.status === status).length;
            return (
              <FilterChip
                key={status}
                active={filter === status}
                label={`${STATUS_LABEL[status]} (${count})`}
                onClick={() => setFilter(status)}
              />
            );
          })}
        </div>
      ) : null}

      {orders.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-border bg-card px-6 py-16 text-center card-soft">
          <p className="font-extrabold text-foreground">No orders yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Place a cash-on-delivery order on the store to see it appear here.
          </p>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {visible.length === 0 ? (
            <li className="rounded-3xl border border-border bg-card px-6 py-10 text-center text-sm text-muted-foreground card-soft">
              No orders in this status.
            </li>
          ) : null}
          {visible.map((order) => (
            <li key={order.id} className="rounded-3xl border border-border bg-card p-5 card-soft">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-extrabold text-foreground">{order.id}</p>
                  <p className="text-sm text-muted-foreground">
                    {customerName(order.customer)} · {order.customer.phone} ·{" "}
                    {new Date(order.createdAt).toLocaleString("en-PK")}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {order.customer.address}
                    {order.customer.apartment ? `, ${order.customer.apartment}` : ""} ·{" "}
                    {order.customer.city}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-foreground">{pkr(order.total)}</p>
                  <label className="mt-2 block text-xs font-bold text-muted-foreground">
                    Status
                    <select
                      value={order.status}
                      onChange={(event) => setStatus(order.id, event.target.value as OrderStatus)}
                      className="mt-1 block rounded-full border border-input bg-transparent px-3 py-1 text-sm font-extrabold text-foreground"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {STATUS_LABEL[status]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
              <ul className="mt-4 divide-y divide-border border-t border-border">
                {order.items.map((item) => (
                  <li key={`${item.slug}-${item.size}`} className="flex items-center gap-3 py-3">
                    <img
                      src={item.image}
                      alt=""
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold text-foreground">{item.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.size} · Qty {item.qty}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-foreground">{pkr(item.price * item.qty)}</p>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FilterChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-xs font-extrabold ${
        active ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/80"
      }`}
    >
      {label}
    </button>
  );
}
