"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getItem, parseList, setItem } from "@/lib/browser-store";
import { MAX_LINE_QTY } from "@/lib/format";

export interface CartLine {
  variantId: string; slug: string; name: string; price: number; size: string; color: string;
  quantity: number; stock: number; category?: string; image?: string | null;
}
interface Ctx {
  lines: CartLine[]; count: number; subtotal: number; ready: boolean;
  drawer: boolean; setDrawer: (open: boolean) => void;
  add: (l: Omit<CartLine, "quantity">, qty?: number) => boolean;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  replace: (fn: (prev: CartLine[]) => CartLine[]) => void;
}
const CartCtx = createContext<Ctx | null>(null);
const KEY = "3riq-cart-v1";
export const maxQty = (stock: number) => Math.max(0, Math.min(stock, MAX_LINE_QTY));

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    const load = () => {
      setLines(parseList<CartLine>(getItem(KEY)));
      setReady(true);
    };
    load();
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) load(); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const next = JSON.stringify(lines);
    if (getItem(KEY) !== next) setItem(KEY, next);
  }, [lines, ready]);

  const add = useCallback<Ctx["add"]>((l, qty = 1) => {
    const have = lines.find((p) => p.variantId === l.variantId)?.quantity ?? 0;
    if (have >= maxQty(l.stock)) return false;
    setLines((prev) => {
      const found = prev.find((p) => p.variantId === l.variantId);
      if (!found) return [...prev, { ...l, quantity: Math.min(qty, maxQty(l.stock)) }];
      return prev.map((p) => (p === found ? { ...p, ...l, quantity: Math.min(p.quantity + qty, maxQty(l.stock)) } : p));
    });
    return true;
  }, [lines]);
  const setQty = useCallback((id: string, qty: number) => {
    setLines((p) => p.flatMap((l) => (l.variantId !== id ? [l] : qty <= 0 ? [] : [{ ...l, quantity: Math.min(qty, maxQty(l.stock)) }])));
  }, []);
  const remove = useCallback((id: string) => setLines((p) => p.filter((l) => l.variantId !== id)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<Ctx>(() => ({
    lines, ready, drawer, setDrawer, add, setQty, remove, clear, replace: setLines,
    count: lines.reduce((s, l) => s + l.quantity, 0),
    subtotal: lines.reduce((s, l) => s + l.quantity * l.price, 0),
  }), [lines, ready, drawer, add, setQty, remove, clear]);

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
