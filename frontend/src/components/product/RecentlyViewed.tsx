"use client";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useStoredList } from "@/lib/storage";
import { SectionHead } from "../ui/Section";
import { ProductRail } from "./ProductRail";
import { useProducts } from "./useProducts";

const KEY = "3riq-recent";
const KEEP = 9;

export function TrackView({ slug }: { slug: string }) {
  const [, update] = useStoredList<string>(KEY);
  useEffect(() => { update((p) => [slug, ...p.filter((s) => s !== slug)].slice(0, KEEP)); }, [slug, update]);
  return null;
}

export function RecentlyViewed({ exclude }: { exclude?: string }) {
  const t = useTranslations("product");
  const [slugs] = useStoredList<string>(KEY);
  const { products } = useProducts(slugs.filter((s) => s !== exclude).slice(0, 8));
  if (products.length === 0) return null;
  return (
    <section className="wrap mt-24">
      <SectionHead title={t("recent")} />
      <div className="mt-8"><ProductRail products={products} /></div>
    </section>
  );
}
