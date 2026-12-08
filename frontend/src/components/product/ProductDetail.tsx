"use client";
import { useState } from "react";
import { Banknote, Minus, Plus, ShieldCheck, Truck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link, useRouter } from "@/i18n/navigation";
import { bySize, colorHex } from "@/lib/format";
import { useEgp } from "@/lib/use-egp";
import { govLabel } from "@/lib/governorates";
import type { Product, ShippingRate } from "@/lib/types";
import { maxQty, useCart } from "@/providers/CartProvider";
import { Gallery } from "./Gallery";
import { useAddToCart } from "./useAddToCart";
import { WishButton } from "./WishButton";
import { useColorName } from "@/lib/use-color-name";

const PERKS = [[Banknote, "cod"], [ShieldCheck, "warrantyShort"], [Truck, "delivery"]] as const;

export function ProductDetail({ product, categoryLabel, rates }: { product: Product; categoryLabel: string; rates: ShippingRate[] }) {
  const colorOf = useColorName();
  const money = useEgp();
  const t = useTranslations("product");
  const locale = useLocale();
  const router = useRouter();
  const { lines } = useCart();
  const addToCart = useAddToCart();
  const colors = [...new Set(product.variants.map((v) => v.color))];
  const sizesFor = (c: string) => product.variants.filter((v) => v.color === c).sort((a, b) => bySize(a.size, b.size));
  const [color, setColor] = useState(colors.find((c) => sizesFor(c).some((v) => v.stock > 0)) ?? colors[0] ?? "");
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [missing, setMissing] = useState(false);
  const [gov, setGov] = useState("");

  const sizes = sizesFor(color);
  const variant = sizes.find((v) => v.size === size);
  const colorOut = sizes.every((v) => v.stock === 0);
  const inCart = lines.find((l) => l.variantId === variant?.id)?.quantity ?? 0;
  const room = variant ? Math.max(0, maxQty(variant.stock) - inCart) : maxQty(Infinity);
  const amount = Math.min(qty, Math.max(1, room));
  const fee = rates.find((r) => r.governorate === gov)?.price;
  const description = locale === "ar" && product.descriptionAr ? product.descriptionAr : product.description;
  const disabled = colorOut || (!!variant && room === 0);
  const label = colorOut ? t("soldOut") : variant && room === 0 ? t("maxReached") : t("add");

  function submit(buyNow: boolean) {
    if (!variant) {
      setMissing(true);
      toast.error(t("pickSize"));
      document.getElementById("sizes")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const ok = addToCart(product, variant, amount, !buyNow);
    if (ok) setQty(1);
    if (buyNow && (ok || inCart > 0)) router.push("/checkout");
  }

  return (
    <div className="grid gap-8 md:grid-cols-12 md:gap-12">
      <div className="min-w-0 md:col-span-7"><Gallery product={product} color={color} /></div>
      <div className="md:col-span-5">
        <p className="eyebrow">{categoryLabel}</p>
        <div className="mt-3 flex items-start justify-between gap-4">
          <h1 className="display min-w-0 text-4xl md:text-[clamp(2.25rem,4.4vw,3.75rem)]">{product.name}</h1>
          <WishButton slug={product.slug} className="shrink-0 border border-border" />
        </div>
        <p className="mt-5 text-2xl tabular-nums">{money(product.price)}</p>
        <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">{description}</p>

        <fieldset className="mt-8">
          <legend className="eyebrow">{t("color")} <span className="ms-2 text-ink">{colorOf(color)}</span></legend>
          <div className="mt-4 flex gap-4 ps-1">
            {colors.map((c) => (
              <button key={c} type="button" onClick={() => { setColor(c); setSize(null); setQty(1); }} aria-label={colorOf(c)} aria-pressed={c === color}
                className={`h-9 w-9 rounded-full border transition-all ${c === color ? "border-ink ring-1 ring-ink ring-offset-4 ring-offset-background" : "border-ink/20"}`}
                style={{ background: colorHex(c) }} />
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-8" id="sizes">
          <legend className="eyebrow">{t("size")}</legend>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {sizes.map((v) => (
              <button key={v.id} type="button" disabled={v.stock === 0} aria-pressed={v.size === size} className="size-chip h-12"
                onClick={() => { setSize(v.size); setMissing(false); setQty(1); }}>{v.size}</button>
            ))}
          </div>
          <p className="mt-3 min-h-5 text-sm" aria-live="polite">
            {missing ? <span className="text-clay">{t("pickSize")}</span>
              : variant && variant.stock <= 5 ? <span className="text-clay">{t("left", { n: variant.stock })}</span>
              : variant ? <span className="text-muted-foreground">{t("inStock")}</span> : null}
          </p>
        </fieldset>

        <div className="mt-4 flex gap-3">
          <div className="flex shrink-0 items-center border border-border" dir="ltr">
            <button type="button" className="h-[3.25rem] w-11 disabled:opacity-30" onClick={() => setQty(amount - 1)} disabled={amount <= 1} aria-label={t("less")}><Minus size={14} className="mx-auto" /></button>
            <span className="w-7 text-center tabular-nums" aria-live="polite">{amount}</span>
            <button type="button" className="h-[3.25rem] w-11 disabled:opacity-30" onClick={() => setQty(amount + 1)} disabled={amount >= room} aria-label={t("more")}><Plus size={14} className="mx-auto" /></button>
          </div>
          <button type="button" className="btn flex-1 !px-4" onClick={() => submit(false)} disabled={disabled}>{label}</button>
        </div>
        {!colorOut && <button type="button" className="btn btn-ghost mt-3 w-full" onClick={() => submit(true)}>{t("buyNow")}</button>}

        <ul className="mt-8 grid grid-cols-3 gap-2 text-center text-xs">
          {PERKS.map(([Icon, k]) => (<li key={k} className="flex flex-col items-center gap-2 bg-card px-2 py-4"><Icon size={20} strokeWidth={1.4} />{t(k)}</li>))}
        </ul>

        <div className="mt-8 border-t border-border">
          <details className="acc" open>
            <summary>{t("specs")}</summary>
            <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 pb-5 text-sm">
              <dt className="text-muted-foreground">{t("category")}</dt><dd>{categoryLabel}</dd>
              <dt className="text-muted-foreground">{t("color")}</dt><dd>{colors.map(colorOf).join(locale === "ar" ? "، " : ", ")}</dd>
              <dt className="text-muted-foreground">{t("size")}</dt><dd>{[...new Set(product.variants.map((v) => v.size))].sort(bySize).join(", ")}</dd>
              {variant && (<><dt className="text-muted-foreground">{t("sku")}</dt><dd dir="ltr" className="rtl:text-right">{variant.sku}</dd></>)}
            </dl>
          </details>
          {rates.length > 0 && (
            <details className="acc">
              <summary>{t("shippingTitle")}</summary>
              <div className="pb-5 text-sm">
                <p className="mb-3 text-muted-foreground">{t("shipping")}</p>
                <select value={gov} onChange={(e) => setGov(e.target.value)} className="field" aria-label={t("pickGov")}>
                  <option value="">{t("pickGov")}</option>
                  {rates.map((r) => (<option key={r.id} value={r.governorate}>{govLabel(r.governorate, locale)}</option>))}
                </select>
                {fee !== undefined && <p className="mt-3">{t("fee")}: <strong>{money(fee)}</strong></p>}
              </div>
            </details>
          )}
          <details className="acc">
            <summary>{t("returnsTitle")}</summary>
            <p className="pb-5 text-sm text-muted-foreground">{t("warranty")} <Link href="/returns" className="text-ink underline">{t("returnsLink")}</Link></p>
          </details>
          <details className="acc">
            <summary>{t("reviews")}</summary>
            <p className="pb-5 text-sm text-muted-foreground">{t("noReviews")}</p>
          </details>
        </div>
      </div>

      <div className="buy-bar md:hidden">
        <div className="min-w-0">
          <p className="truncate text-xs text-muted-foreground">{colorOf(color)}{size ? ` / ${size}` : ""}</p>
          <p className="font-semibold tabular-nums">{money(product.price * amount)}</p>
        </div>
        <button type="button" className="btn !h-12 flex-1 !px-3" onClick={() => submit(false)} disabled={disabled}>{label}</button>
      </div>
    </div>
  );
}
