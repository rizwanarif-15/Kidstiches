import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  ORDERS_CHANNEL,
  ORDERS_STORAGE_KEY,
  readOrders,
  type NewOrderPayload,
  type OrderStatus,
  type StoreOrder,
} from "@/lib/order-types";

export {
  ORDER_STATUSES,
  ORDERS_CHANNEL,
  STATUS_LABEL,
  customerName,
  type OrderStatus,
  type StoreOrder,
  type OrderCustomer,
} from "@/lib/order-types";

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

function nextOrderId(existing: StoreOrder[]) {
  let id = "";
  do {
    id = `KS-${Math.floor(100000 + Math.random() * 900000)}`;
  } while (existing.some((order) => order.id === id));
  return id;
}

function persist(orders: StoreOrder[]) {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    /* ignore quota */
  }
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [orders, setOrders] = useState<StoreOrder[]>([]);

  useEffect(() => {
    setOrders(readOrders());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    persist(orders);
  }, [orders, ready]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== ORDERS_STORAGE_KEY) return;
      setOrders(readOrders());
    };
    window.addEventListener("storage", onStorage);

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(ORDERS_CHANNEL);
      channel.onmessage = () => {
        setOrders(readOrders());
      };
    } catch {
      /* BroadcastChannel unavailable */
    }

    return () => {
      window.removeEventListener("storage", onStorage);
      channel?.close();
    };
  }, []);

  const placeOrder = useCallback((payload: NewOrderPayload) => {
    const created: StoreOrder = {
      id: nextOrderId(readOrders()),
      createdAt: new Date().toISOString(),
      status: "new",
      seen: false,
      customer: payload.customer,
      items: payload.items,
      subtotal: payload.subtotal,
      shipping: payload.shipping,
      total: payload.subtotal + payload.shipping,
    };
    setOrders((prev) => {
      if (prev.some((order) => order.id === created.id)) return prev;
      const next = [created, ...prev];
      persist(next);
      return next;
    });
    try {
      const channel = new BroadcastChannel(ORDERS_CHANNEL);
      channel.postMessage({ type: "new-order", order: created });
      channel.close();
    } catch {
      /* ignore */
    }
    return created;
  }, []);

  const setStatus = useCallback((id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((order) => (order.id === id ? { ...order, status } : order)));
  }, []);

  const markSeen = useCallback((id: string) => {
    setOrders((prev) => prev.map((order) => (order.id === id ? { ...order, seen: true } : order)));
  }, []);

  const markAllSeen = useCallback(() => {
    setOrders((prev) => prev.map((order) => (order.seen ? order : { ...order, seen: true })));
  }, []);

  const unreadCount = orders.filter((order) => !order.seen).length;
  const newCount = orders.filter((order) => order.status === "new").length;
  const processingCount = orders.filter((order) => order.status === "processing").length;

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
    [
      ready,
      orders,
      unreadCount,
      newCount,
      processingCount,
      placeOrder,
      setStatus,
      markSeen,
      markAllSeen,
    ],
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used within OrdersProvider");
  return ctx;
}
