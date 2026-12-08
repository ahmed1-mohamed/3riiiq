"use client";
import { useEffect, useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { productQuery } from "@/lib/queries";
import { useCart } from "./CartProvider";

export function useCartCheck() {
  const { lines, ready, replace } = useCart();
  const slugs = useMemo(() => [...new Set(lines.map((l) => l.slug))].sort(), [lines]);
  const results = useQueries({
    queries: slugs.map((slug) => ({ ...productQuery(slug), staleTime: 15_000, refetchOnMount: "always" as const })),
  });
  const checking = !ready || results.some((r) => r.isPending);
  const failed = results.some((r) => r.isError);
  const fresh = results.map((r) => r.dataUpdatedAt).join(",");

  useEffect(() => {
    const bySlug = new Map(slugs.map((s, i) => [s, results[i]?.data]));
    replace((prev) => {
      let changed = false;
      const next = prev.map((l) => {
        const p = bySlug.get(l.slug);
        if (p === undefined) return l;
        const stock = p?.variants.find((x) => x.id === l.variantId)?.stock ?? 0;
        const price = p?.price ?? l.price;
        const quantity = stock > 0 ? Math.min(l.quantity, stock) : l.quantity;
        const image = p?.images[0] ?? null;
        const category = p?.category ?? l.category;
        if (stock === l.stock && price === l.price && quantity === l.quantity && image === (l.image ?? null) && category === l.category) return l;
        changed = true;
        return { ...l, stock, price, quantity, image, category };
      });
      return changed ? next : prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fresh, slugs, replace]);

  return { checking, failed, blocked: lines.some((l) => l.stock <= 0), retry: () => results.forEach((r) => r.refetch()) };
}
