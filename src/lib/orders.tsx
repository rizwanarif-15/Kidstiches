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
import {
  ORDERS_CHANNEL,
  type NewOrderPayload,
  type OrderStatus,
  type StoreOrder,
} from "@/lib/order-types";
import { ordersApi, type ApiOrder } from "@/lib/api";

export {
  ORDER_STATUSES,
  ORDERS_CHANNEL,
  STATUS_LABEL,
  customerName,
  type OrderStatus,
  type StoreOrder,
  type OrderCustomer,
} from "@/lib/order-types";

// Map backend ApiOrder -> frontend StoreOrder shape
function toStoreOrder(o: ApiOrder): StoreOrder {
  const statusMap: Record<string, OrderStatus> = {
    pending: "new",
    processing: "processing",
    shipped: "dispatched",
    delivered: "completed",
    cancelled: "cancelled",
  };
  const nameParts = o.customerName.split(" ");
  return {
    id: o.orderNumber,
    createdAt: o.createdAt,
    status: (statusMap[o.status] ?? "new") as OrderStatus,
    seen: false,
    customer: {
      email: o.email,
      firstName: nameParts[0] ?? "",
      lastName: nameParts.slice(1).join(" ") || o.customerName,
      address: o.address,
      city: o.city,
      phone: o.phone,
    },
    items: (o.items ?? []).map((item) => ({
      slug: item.slug,
      title: item.title,
      image: item.image,
      price: Number(item.price),
      size: item.size ?? "",
      qty: item.qty,
    })),
    subtotal: Number(o.subtotal),
    shipping: Number(o.shippingFee),
    total: Number(o.total),
  };
}

type OrdersValue = {
  ready: boolean;
  orders: StoreOrder[];
  unreadCount: number;
  newCount: number;
  processingCount: number;
  placeOrder: (payload: NewOrderPayload) => StoreOrder;
  setStatus: (id: string, status: OrderStatus) => void;
  markSeen: (id: string) => void;
  markAllSeen: () => void;
};

const OrdersContext = createContext<OrdersValue | null>(null);

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [orders, setOrders] = useState<StoreOrder[]>([]);

  // Load all orders from backend on mount
  useEffect(() => {
    let cancelled = false;
    ordersApi
      .getAll()
      .then((res) => {
        if (!cancelled) {
          setOrders(res.data.map(toStoreOrder));
          setReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setReady(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Place order — sends to backend, updates local state immediately
  const placeOrder = useCallback((payload: NewOrderPayload) => {
    const { customer, items, subtotal, shipping } = payload;

    const optimistic: StoreOrder = {
      id: `KS-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      status: "new",
      seen: false,
      customer,
      items,
      subtotal,
      shipping,
      total: subtotal + shipping,
    };

    setOrders((prev) => [optimistic, ...prev]);

    // Build create payload — strip undefined optional fields
    const createData = {
      lastName: customer.lastName,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
      items: items.map((item) => ({
        slug: item.slug,
        title: item.title,
        image: item.image,
        price: item.price,
        size: item.size,
        qty: item.qty,
      })),
      subtotal,
      shippingFee: shipping,
      total: subtotal + shipping,
      ...(customer.firstName ? { firstName: customer.firstName } : {}),
      ...(customer.apartment ? { apartment: customer.apartment } : {}),
      ...(customer.postalCode ? { postalCode: customer.postalCode } : {}),
    };

    ordersApi
      .create(createData)
      .then((res) => {
        const saved = toStoreOrder(res.data);
        setOrders((prev) =>
          prev.map((o) => (o.id === optimistic.id ? { ...saved, seen: false } : o)),
        );
        try {
          const channel = new BroadcastChannel(ORDERS_CHANNEL);
          channel.postMessage({ type: "new-order" });
          channel.close();
        } catch {
          /* ignore */
        }
      })
      .catch(() => {
        toast.error("Order could not be saved to server. Please try again.");
        setOrders((prev) => prev.filter((o) => o.id !== optimistic.id));
      });

    return optimistic;
  }, []);

  // Update status — syncs with backend
  const setStatus = useCallback((id: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o)),
    );
    const backendMap: Record<OrderStatus, string> = {
      new: "pending",
      processing: "processing",
      dispatched: "shipped",
      completed: "delivered",
      cancelled: "cancelled",
    };
    ordersApi.getAll().then((res) => {
      const found = res.data.find((o) => o.orderNumber === id);
      if (found) {
        ordersApi.updateStatus(found.id, backendMap[status]).catch(() => {
          toast.error("Failed to update order status on server");
        });
      }
    }).catch(() => {});
  }, []);

  const markSeen = useCallback((id: string) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, seen: true } : o)));
  }, []);

  const markAllSeen = useCallback(() => {
    setOrders((prev) => prev.map((o) => ({ ...o, seen: true })));
  }, []);

  const unreadCount = orders.filter((o) => !o.seen).length;
  const newCount = orders.filter((o) => o.status === "new").length;
  const processingCount = orders.filter((o) => o.status === "processing").length;

  const value = useMemo<OrdersValue>(
    () => ({
      ready,
      orders,
      unreadCount,
      newCount,
      processingCount,
      placeOrder,
      setStatus,
      markSeen,
      markAllSeen,
    }),
    [ready, orders, unreadCount, newCount, processingCount, placeOrder, setStatus, markSeen, markAllSeen],
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used within OrdersProvider");
  return ctx;
}