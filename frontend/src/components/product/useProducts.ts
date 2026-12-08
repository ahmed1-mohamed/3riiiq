"use client";
import { useQueries } from "@tanstack/react-query";
import { productQuery } from "@/lib/queries";

export function useProducts(slugs: string[]) {
  const results = useQueries({ queries: slugs.map(productQuery) });
  return {
    products: results.flatMap((r) => (r.data ? [r.data] : [])),
    loading: results.some((r) => r.isPending),
    failed: results.some((r) => r.isError),
  };
}
