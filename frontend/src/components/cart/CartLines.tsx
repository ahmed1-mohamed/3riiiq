"use client";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { colorHex } from "@/lib/format";
import { useEgp } from "@/lib/use-egp";
import { maxQty, useCart } from "@/providers/CartProvider";
import { ProductArt } from "../GarmentArt";
import { useColorName } from "@/lib/use-color-name";

export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const colorOf = useColorName();
  const money = useEgp();
  const t = useTranslations("cart");
  const { lines, setQty, remove } = useCart();
  return (
    <ul>
      {lines.map((l) => (
        <li key={l.variantId} className="flex gap-4 border-b border-border py-5">
          <Link href={`/product/${l.slug}`} onClick={onNavigate} className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden bg-tile">
            <ProductArt product={{ slug: l.slug, name: l.name, category: l.category, images: l.image ? [l.image] : [] }} color={l.color} sizes="96px" />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
            <div className="flex justify-between gap-3">
              <div className="min-w-0">
                <Link href={`/product/${l.slug}`} onClick={onNavigate} className="u-link font-medium">{l.name}</Link>
                <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="h-2.5 w-2.5 rounded-full border border-ink/20" style={{ background: colorHex(l.color) }} />{colorOf(l.color)} / {l.size}
                </p>
              </div>
              <p className="whitespace-nowrap text-sm tabular-nums">{money(l.price * l.quantity)}</p>
            </div>
            {l.stock <= 0 ? <p className="text-sm text-clay">{t("unavailable")}</p> : l.quantity >= maxQty(l.stock) && <p className="text-xs text-clay">{t("maxQty", { n: maxQty(l.stock) })}</p>}
            <div className="flex items-center justify-between">
              <div className="flex items-center border border-border" dir="ltr">
                <button type="button" className="h-10 w-10 disabled:opacity-30" aria-label={t("less")} disabled={l.quantity <= 1} onClick={() => setQty(l.variantId, l.quantity - 1)}><Minus size={13} className="mx-auto" /></button>
                <span className="w-7 text-center text-sm tabular-nums">{l.quantity}</span>
                <button type="button" className="h-10 w-10 disabled:opacity-30" aria-label={t("more")} disabled={l.quantity >= maxQty(l.stock)} onClick={() => setQty(l.variantId, l.quantity + 1)}><Plus size={13} className="mx-auto" /></button>
              </div>
              <button type="button" className="u-link flex items-center gap-1.5 py-2 text-sm text-muted-foreground" onClick={() => remove(l.variantId)}><Trash2 size={14} />{t("remove")}</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
