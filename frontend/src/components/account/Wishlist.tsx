"use client";
import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { useHydrated, useWishlist } from "@/lib/storage";
import { ProductCard } from "../product/ProductCard";
import { useProducts } from "../product/useProducts";
import { Empty, GridSkeleton } from "../ui/State";

export function Wishlist() {
  const t = useTranslations("wishlist");
  const c = useTranslations("common");
  const ready = useHydrated();
  const { slugs } = useWishlist();
  const { products, loading, failed } = useProducts(slugs);
  if (!ready || (loading && products.length === 0 && slugs.length > 0)) return <GridSkeleton count={4} />;
  if (products.length === 0) {
    return failed
      ? <Empty title={c("offlineTitle")} body={c("loadError")} />
      : <Empty title={t("emptyTitle")} body={t("emptyBody")} href="/shop" cta={t("browse")} icon={<Heart strokeWidth={1.3} />} />;
  }
  return (
    <>
      <p className="mb-6 text-sm text-muted-foreground">{t("deviceNote")}</p>
      <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-x-5">
        {products.map((p) => (<ProductCard key={p.id} product={p} />))}
      </div>
    </>
  );
}
