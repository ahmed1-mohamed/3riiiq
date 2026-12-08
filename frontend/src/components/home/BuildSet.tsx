"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { bySize } from "@/lib/format";
import { useEgp } from "@/lib/use-egp";
import type { Product } from "@/lib/types";
import { useCart } from "@/providers/CartProvider";
import { ProductArt } from "../GarmentArt";
import { useAddToCart } from "../product/useAddToCart";
import { useColorName } from "@/lib/use-color-name";

function usePiece(options: Product[]) {
  const [slug, setSlug] = useState(options[0].slug);
  const [variantId, setVariantId] = useState("");
  const product = options.find((p) => p.slug === slug) ?? options[0];
  const variants = [...product.variants].sort((a, b) => a.color.localeCompare(b.color) || bySize(a.size, b.size));
  const variant = variants.find((v) => v.id === variantId);
  return { options, product, variants, variant, setSlug: (s: string) => { setSlug(s); setVariantId(""); }, setVariantId };
}

export function BuildSet({ tops, bottoms }: { tops: Product[]; bottoms: Product[] }) {
  const colorOf = useColorName();
  const money = useEgp();
  const t = useTranslations("set");
  const addToCart = useAddToCart();
  const { setDrawer } = useCart();
  const top = usePiece(tops);
  const bottom = usePiece(bottoms);
  const pieces = [top, bottom];

  function addBoth() {
    if (!top.variant || !bottom.variant) return toast.error(t("pick"));
    const a = addToCart(top.product, top.variant, 1, false);
    const b = addToCart(bottom.product, bottom.variant, 1, false);
    if (a || b) setDrawer(true);
  }

  return (
    <div className="bg-card p-5 md:p-10">
      <div className="grid gap-5 sm:grid-cols-2">
        {pieces.map((p, i) => (
          <div key={i}>
            <Link href={`/product/${p.product.slug}`} className="relative block aspect-square overflow-hidden bg-tile">
              <ProductArt product={p.product} color={p.variant?.color ?? p.variants[0]?.color ?? "Black"} />
            </Link>
            <select className="field mt-3" value={p.product.slug} onChange={(e) => p.setSlug(e.target.value)} aria-label={t(i === 0 ? "top" : "bottom")}>
              {p.options.map((o) => (<option key={o.id} value={o.slug}>{o.name} - {money(o.price)}</option>))}
            </select>
            <select className="field mt-2" value={p.variant?.id ?? ""} onChange={(e) => p.setVariantId(e.target.value)} aria-label={t("option")}>
              <option value="">{t("option")}</option>
              {p.variants.map((v) => (<option key={v.id} value={v.id} disabled={v.stock === 0}>{colorOf(v.color)} / {v.size}{v.stock === 0 ? ` (${t("out")})` : ""}</option>))}
            </select>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-lg">{t("total")}: <strong className="tabular-nums">{money(top.product.price + bottom.product.price)}</strong></p>
        <button type="button" className="btn" onClick={addBoth}>{t("add")}</button>
      </div>
    </div>
  );
}
