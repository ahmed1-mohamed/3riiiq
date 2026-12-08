"use client";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { Product } from "@/lib/types";
import { ART_VIEWS, isPhoto, ProductArt, type ArtView } from "../GarmentArt";
import { Drawer } from "../ui/Drawer";

export function Gallery({ product, color }: { product: Product; color: string }) {
  const t = useTranslations("product");
  const c = useTranslations("common");
  const photos = product.images.filter(isPhoto);
  const views: { index: number; view: ArtView }[] = photos.length
    ? photos.map((_, index) => ({ index, view: "full" }))
    : (Object.keys(ART_VIEWS) as ArtView[]).map((view) => ({ index: 0, view }));
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const shown = Math.min(active, views.length - 1);

  const select = (i: number) => {
    setActive(i);
    track.current?.children[i]?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
  };
  const onScroll = () => {
    const el = track.current;
    if (el) setActive(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
  };

  return (
    <div className="md:sticky md:top-24 md:flex md:gap-3">
      <div className="hidden w-20 shrink-0 flex-col gap-3 md:flex">
        {views.map((v, i) => (
          <button key={i} type="button" onClick={() => select(i)} aria-label={`${t("photoAlt")} ${i + 1}`} aria-pressed={i === shown}
            className={`relative aspect-[4/5] overflow-hidden border bg-tile transition-opacity ${i === shown ? "border-ink" : "border-transparent opacity-60 hover:opacity-100"}`}>
            <ProductArt product={product} color={color} index={v.index} view={v.view} sizes="80px" />
          </button>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div ref={track} onScroll={onScroll} className="no-bar -mx-5 flex snap-x snap-mandatory overflow-x-auto md:mx-0 md:overflow-hidden">
          {views.map((v, i) => (
            <button key={i} type="button" onClick={() => setZoom(true)} aria-label={t("zoom")}
              className="relative aspect-[4/5] w-full shrink-0 cursor-zoom-in snap-start overflow-hidden bg-tile">
              <ProductArt product={product} color={color} index={v.index} view={v.view} sizes="(min-width:768px) 50vw, 100vw" priority={i === 0} />
            </button>
          ))}
        </div>
        <div className="mt-3 flex justify-center gap-1.5 md:hidden" aria-hidden>
          {views.map((_, i) => (<span key={i} className={`h-1 transition-all ${i === shown ? "w-6 bg-ink" : "w-3 bg-border"}`} />))}
        </div>
        {!photos.length && <p className="mt-2 text-xs text-muted-foreground">{t("illustration")}</p>}
      </div>
      <Drawer open={zoom} onClose={() => setZoom(false)} title={product.name} side="top" closeLabel={c("close")}>
        <div className="relative mx-auto h-[82vh] w-full max-w-3xl bg-tile">
          <ProductArt product={product} color={color} index={views[shown].index} view={views[shown].view} sizes="100vw" className="!object-contain" />
        </div>
      </Drawer>
    </div>
  );
}
