import type { Order, Paged, Product, ShippingRate, User } from "./types";

const isServer = typeof window === "undefined";
const BASE = isServer ? `${process.env.API_URL ?? "http://localhost:4000"}/api` : "/backend";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

type Init = RequestInit & { token?: string; revalidate?: number };

export async function api<T>(path: string, init: Init = {}): Promise<T> {
  const { token, headers, revalidate, ...rest } = init;
  const res = await fetch(`${BASE}${path}`, {
    ...(revalidate === undefined ? { cache: "no-store" as const } : { next: { revalidate } }),
    ...rest,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const m = body?.message;
    throw new ApiError(res.status, Array.isArray(m) ? m.join(", ") : m || res.statusText);
  }
  return body as T;
}

export const getProducts = (qs = "", init?: Init) => api<Paged<Product>>(`/products${qs ? `?${qs}` : ""}`, init);
export const getProduct = (slug: string) => api<Product>(`/products/${encodeURIComponent(slug)}`);
export const getRates = () => api<ShippingRate[]>("/shipping/rates", { revalidate: 60 });
export const getPaymentMethods = () => api<{ methods: string[] }>("/payments/methods", { revalidate: 60 });
export const getMe = (token: string) => api<User>("/auth/me", { token });
export const getMyOrders = (token: string, page = 1, pageSize = 8) => api<Paged<Order>>(`/orders?page=${page}&pageSize=${pageSize}`, { token });
export const getOrder = (id: string, token: string) => api<Order>(`/orders/${encodeURIComponent(id)}`, { token });
