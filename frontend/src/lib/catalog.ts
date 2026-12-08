import { cache } from "react";
import { getProducts, getRates } from "./api";
import { bySize } from "./format";
import type { Product } from "./types";

export async function fetchAll(params: URLSearchParams, revalidate?: number): Promise<Product[]> {
  const out: Product[] = [];
  for (let page = 1; ; page++) {
    const qs = new URLSearchParams(params);
    qs.set("page", String(page));
    qs.set("pageSize", "100");
    const res = await getProducts(qs.toString(), { revalidate });
    out.push(...res.items);
    if (page >= res.totalPages) return out;
  }
}

export const getCatalog = cache(async (): Promise<Product[] | null> => {
  try { return await fetchAll(new URLSearchParams(), 30); } catch { return null; }
});

export const getShipping = cache(async () => {
  try { return await getRates(); } catch { return []; }
});

export const categoriesOf = (items: Product[]) => [...new Set(items.map((p) => p.category))].sort();
export const colorsOf = (items: Product[]) => [...new Set(items.flatMap((p) => p.variants.map((v) => v.color)))].sort();
export const sizesOf = (items: Product[]) => [...new Set(items.flatMap((p) => p.variants.map((v) => v.size)))].sort(bySize);
export const inStock = (p: Product) => p.variants.some((v) => v.stock > 0);

export const COLLECTIONS = {
  winter: { tone: "#232b3a", color: "Black", match: (p: Product) => p.category === "hoodies" },
  "black-edit": { tone: "#14130f", color: "Black", match: (p: Product) => p.variants.some((v) => v.color === "Black") },
  "earth-tones": { tone: "#5d5f45", color: "Sand", match: (p: Product) => p.variants.some((v) => ["Sand", "Olive"].includes(v.color)) },
  "under-1300": { tone: "#9c4a30", color: "Olive", match: (p: Product) => p.price <= 1300 },
} as const;
export type CollectionSlug = keyof typeof COLLECTIONS;
export const isCollection = (s: string): s is CollectionSlug => Object.hasOwn(COLLECTIONS, s);
