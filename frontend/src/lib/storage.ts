"use client";
import { useCallback, useSyncExternalStore } from "react";
import { getItem, parseList, setItem } from "./browser-store";

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();
const EMPTY: never[] = [];

function read<T>(key: string): T[] {
  const raw = getItem(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T[];
  const parsed = parseList<T>(raw);
  const value = parsed.length ? parsed : (EMPTY as T[]);
  cache.set(key, { raw, value });
  return value;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => { listeners.delete(cb); window.removeEventListener("storage", cb); };
}

export function useStoredList<T>(key: string) {
  const list = useSyncExternalStore(subscribe, () => read<T>(key), () => EMPTY as T[]);
  const update = useCallback((fn: (prev: T[]) => T[]) => {
    if (setItem(key, JSON.stringify(fn(read<T>(key))))) listeners.forEach((l) => l());
  }, [key]);
  return [list, update] as const;
}

export const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);

export function useWishlist() {
  const [slugs, update] = useStoredList<string>("3riq-wishlist");
  const toggle = useCallback((slug: string) => update((p) => (p.includes(slug) ? p.filter((s) => s !== slug) : [slug, ...p])), [update]);
  return { slugs, toggle, has: (slug: string) => slugs.includes(slug) };
}

export interface Address { id: string; name: string; phone: string; governorate: string; city: string; address: string }
export const useAddresses = (userId: string | undefined) => useStoredList<Address>(`3riq-addresses:${userId ?? "guest"}`);
