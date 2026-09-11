import type { CartItem } from "@/lib/cart";

export const ORDERS_STORAGE_KEY = "kidsstitch-orders";
export const ORDERS_CHANNEL = "kidsstitch-orders";

export const ORDER_STATUSES = [
  "new",
  "processing",
  "dispatched",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type OrderCustomer = {
  email: string;
  firstName?: string | undefined;
  lastName: string;
  address: string;
  apartment?: string | undefined;
  city: string;
  postalCode?: string | undefined;
  phone: string;
};

export type OrderItem = Pick<CartItem, "slug" | "title" | "image" | "price" | "size" | "qty">;

export type StoreOrder = {
  id: string;
  createdAt: string;
  status: OrderStatus;
  seen: boolean;
  customer: OrderCustomer;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: "New",
  processing: "Processing",
  dispatched: "Dispatched",
  completed: "Completed",
  cancelled: "Cancelled",
};

function isOrder(value: unknown): value is StoreOrder {
  if (!value || typeof value !== "object") return false;
  const order = value as StoreOrder;
  return (
    typeof order.id === "string" &&
    typeof order.createdAt === "string" &&
    typeof order.status === "string" &&
    typeof order.seen === "boolean" &&
    Array.isArray(order.items)
  );
}

export function readOrders(): StoreOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isOrder);
  } catch {
    return [];
  }
}

export function customerName(customer: OrderCustomer) {
  return [customer.firstName, customer.lastName].filter(Boolean).join(" ") || customer.email;
}

export type NewOrderPayload = {
  customer: OrderCustomer;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
};
