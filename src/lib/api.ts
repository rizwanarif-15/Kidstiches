// Central API utility. Configure VITE_API_BASE_URL in Vercel for each environment.
const BASE_URL = `${(import.meta.env.VITE_API_BASE_URL || "https://kidsstitche-backend-q4od19bfp-rizwanarif1565-9217.vercel.app").replace(/\\/$/, "")}/api`;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "Unknown error");
    throw new Error(`API ${options?.method || "GET"} ${path} failed (${res.status}): ${text}`);
  }
  return res.json() as Promise<T>;
}

// ── Products ──────────────────────────────────────────────────────────────────

export interface ApiProduct {
  id: string;
  slug: string;
  title: string;
  category: string;
  price: number;
  compareAt?: number | null | undefined;
  image: string;
  images?: string[];
  badge?: string | null;
  description: string;
  inStock?: boolean;
  stockQuantity?: number;
}

interface ProductsResponse {
  success: boolean;
  total: number;
  data: ApiProduct[];
}

interface SingleProductResponse {
  success: boolean;
  data: ApiProduct;
}

export const productsApi = {
  getAll: (params?: { category?: string; q?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== "all") qs.set("category", params.category);
    if (params?.q) qs.set("q", params.q);
    const query = qs.toString() ? `?${qs.toString()}` : "";
    return request<ProductsResponse>(`/products${query}`);
  },

  getBySlug: (slug: string) =>
    request<SingleProductResponse>(`/products/slug/${slug}`),

  getById: (id: string) =>
    request<SingleProductResponse>(`/products/${id}`),

  create: (product: Omit<ApiProduct, "id">) =>
    request<SingleProductResponse>("/products", {
      method: "POST",
      body: JSON.stringify(product),
    }),

  update: (id: string, patch: Partial<Omit<ApiProduct, "id">>) =>
    request<SingleProductResponse>(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(patch),
    }),

  remove: (id: string) =>
    request<{ success: boolean; message: string }>(`/products/${id}`, {
      method: "DELETE",
    }),
};

// ── Orders ────────────────────────────────────────────────────────────────────

export interface ApiOrderItem {
  slug: string;
  title: string;
  image: string;
  price: number;
  size?: string;
  qty: number;
}

export interface CreateOrderPayload {
  firstName?: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  apartment?: string;
  city: string;
  postalCode?: string;
  items: ApiOrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
}

export interface ApiOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  items: ApiOrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  paymentMethod: string;
  createdAt: string;
}

interface OrdersResponse {
  success: boolean;
  total: number;
  data: ApiOrder[];
}

interface SingleOrderResponse {
  success: boolean;
  data: ApiOrder;
}

export const ordersApi = {
  getAll: (params?: { status?: string }) => {
    const qs = params?.status && params.status !== "all" ? `?status=${params.status}` : "";
    return request<OrdersResponse>(`/orders${qs}`);
  },

  getById: (id: string) =>
    request<SingleOrderResponse>(`/orders/${id}`),

  create: (payload: CreateOrderPayload) =>
    request<SingleOrderResponse>("/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateStatus: (id: string, status: string) =>
    request<SingleOrderResponse>(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};