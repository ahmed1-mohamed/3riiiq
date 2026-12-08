"use client";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { Product, Variant } from "@/lib/types";
import { useCart } from "@/providers/CartProvider";

export function useAddToCart() {
  const t = useTranslations("product");
  const { add, setDrawer } = useCart();
  return (product: Product, variant: Variant, quantity = 1, openDrawer = true) => {
    const ok = add({
      variantId: variant.id, slug: product.slug, name: product.name, price: product.price, size: variant.size,
      color: variant.color, stock: variant.stock, category: product.category, image: product.images[0] ?? null,
    }, quantity);
    if (!ok) toast.error(t(variant.stock <= 0 ? "soldOut" : "maxReached"));
    else if (openDrawer) setDrawer(true);
    return ok;
  };
}
