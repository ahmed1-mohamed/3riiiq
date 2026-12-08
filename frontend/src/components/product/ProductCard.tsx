"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { bySize, colorHex } from "@/lib/format";
import { useEgp } from "@/lib/use-egp";
import type { Product } from "@/lib/types";
import { isPhoto, ProductArt } from "../GarmentArt";
import { useAddToCart } from "./useAddToCart";
import { WishButton } from "./WishButton";
import { useColorName } from "@/lib/use-color-name";

const LOW_STOCK = 8;

export function ProductCard({ product, defaultColor, isNew, priority }: { product: Product; defaultColor?: string; isNew?: boolean; priority?: boolean }) {
  const colorOf = useColorName();
  const money = useEgp();
  const t = useTranslations("shop");
  const addToCart = useAddToCart();
  const colors = [...new Set(product.variants.map((v) => v.color))];
  const [color, setColor] = useState(defaultColor && colors.includes(defaultColor) ? defaultColor : colors[0] ?? "Black");
  const sizes = product.variants.filter((v) => v.color === color).sort((a, b) => bySize(a.size, b.size));
  const total = product.variants.reduce((s, v) => s + v.stock, 0);
  const soldOut = total === 0;
  const swaps = isPhoto(product.images[1]) || !isPhoto(product.images[0]);
  const href = `/product/${product.slug}`;

  return (
    <article className="group relative">
      <div className="relative aspect-[4/5] overflow-hidden bg-tile">
        <Link href={href} className="absolute inset-0" aria-label={product.name}>
          <ProductArt product={product} color={color} priority={priority} className={`card-img ${swaps ? "card-img-a" : ""}`} />
          {swaps && <ProductArt product={product} color={color} index={1} view="upper" className="card-img card-img-b" />}
        </Link>
        <div className="pointer-events-none absolute start-2.5 top-2.5 flex flex-col items-start gap-1.5">
          {soldOut ? <span className="tag bg-ink text-bone">{t("soldOut")}</span>
            : isNew ? <span className="tag bg-background">{t("newTag")}</span> : null}
          {!soldOut && total <= LOW_STOCK && <span className="tag bg-clay text-white">{t("lowStock")}</span>}
        </div>
        <WishButton slug={product.slug} className="absolute end-2.5 top-2.5" />
        {!soldOut && (
          <div className="quick-add absolute inset-x-2.5 bottom-2.5 hidden bg-background/95 p-2.5 backdrop-blur md:block">
            <p className="eyebrow mb-2 flex items-center gap-1.5"><Plus size={12} />{t("quickAdd")}</p>
            <div className="flex gap-1.5">
              {sizes.map((v) => (
                <button key={v.id} type="button" disabled={v.stock === 0} onClick={() => addToCart(product, v)} className="size-chip h-9 flex-1">{v.size}</button>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="mt-3">
        <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-3">
          <h3 className="text-[0.92rem] font-medium"><Link href={href} className="u-link">{product.name}</Link></h3>
          <p className="shrink-0 whitespace-nowrap text-[0.92rem] tabular-nums">{money(product.price)}</p>
        </div>
        <div className="-ms-1 mt-1 flex">
          {colors.map((c) => (
            <button key={c} type="button" onClick={() => setColor(c)} aria-label={colorOf(c)} aria-pressed={c === color} title={colorOf(c)} className="p-1.5">
              <span className={`block h-3.5 w-3.5 rounded-full border border-ink/25 ${c === color ? "ring-1 ring-ink ring-offset-2 ring-offset-background" : ""}`} style={{ background: colorHex(c) }} />
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}
