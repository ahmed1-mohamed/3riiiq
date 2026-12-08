"use client";
import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { api } from "@/lib/api";
import { maxQty, useCart, type CartLine } from "./CartProvider";

interface ServerCart {
  items: { variantId: string; quantity: number; size: string; color: string; stock: number;
    product: { slug: string; name: string; price: number; image: string | null } }[];
}

export function CartSync() {
  const { data } = useSession();
  const token = data?.accessToken;
  const { lines, ready, replace } = useCart();
  const saved = useRef(new Map<string, number>());
  const queue = useRef(Promise.resolve());
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !ready) return;
    let stale = false;
    api<ServerCart>("/cart", { token }).then((cart) => {
      if (stale) return;
      saved.current = new Map(cart.items.map((i) => [i.variantId, i.quantity]));
      replace((local) => {
        const merged = new Map<string, CartLine>(local.map((l) => [l.variantId, l]));
        for (const i of cart.items) {
          const mine = merged.get(i.variantId);
          const quantity = Math.min(Math.max(mine?.quantity ?? 0, i.quantity), maxQty(i.stock));
          if (quantity === 0) continue;
          merged.set(i.variantId, {
            variantId: i.variantId, slug: i.product.slug, name: i.product.name, price: i.product.price,
            size: i.size, color: i.color, stock: i.stock, image: i.product.image, category: mine?.category, quantity,
          });
        }
        return [...merged.values()];
      });
      setLoadedFor(token);
    }, () => {
      setLoadedFor(null);
    });
    return () => { stale = true; };
  }, [token, ready, replace]);

  useEffect(() => {
    if (!token || loadedFor !== token) return;
    const id = setTimeout(() => {
      const want = new Map(lines.map((l) => [l.variantId, l.quantity]));
      const changes = [...new Set([...want.keys(), ...saved.current.keys()])]
        .filter((v) => want.get(v) !== saved.current.get(v))
        .map((variantId) => ({ variantId, quantity: want.get(variantId) ?? 0 }));
      for (const c of changes) {
        queue.current = queue.current.then(async () => {
          const stored = await api("/cart/items", { method: "PUT", token, body: JSON.stringify(c) }).then(() => true, () => false);
          if (!stored) return;
          if (c.quantity) saved.current.set(c.variantId, c.quantity); else saved.current.delete(c.variantId);
        });
      }
    }, 500);
    return () => clearTimeout(id);
  }, [lines, token, loadedFor]);

  return null;
}
