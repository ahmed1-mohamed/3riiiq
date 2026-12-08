"use client";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function ProductRail({ products, markNew }: { products: Product[]; markNew?: boolean }) {
  const t = useTranslations("common");
  const ref = useRef<HTMLDivElement>(null);
  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const rtl = document.documentElement.dir === "rtl" ? -1 : 1;
    el.scrollBy({ left: dir * rtl * el.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <div>
      <div ref={ref} className="rail">
        {products.map((p, i) => (<div key={p.id}><ProductCard product={p} isNew={markNew && i < 2} /></div>))}
      </div>
      {products.length > 4 && (
        <div className="mt-4 hidden justify-end gap-2 md:flex">
          <button type="button" className="round-btn" onClick={() => go(-1)} aria-label={t("prev")}><ChevronLeft size={18} className="rtl:rotate-180" /></button>
          <button type="button" className="round-btn" onClick={() => go(1)} aria-label={t("next")}><ChevronRight size={18} className="rtl:rotate-180" /></button>
        </div>
      )}
    </div>
  );
}
