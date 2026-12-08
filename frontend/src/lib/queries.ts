import { ApiError, getProduct } from "./api";
import type { Product } from "./types";

export const productQuery = (slug: string) => ({
  queryKey: ["product", slug] as const,
  queryFn: async (): Promise<Product | null> => {
    try {
      return await getProduct(slug);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }
  },
});
