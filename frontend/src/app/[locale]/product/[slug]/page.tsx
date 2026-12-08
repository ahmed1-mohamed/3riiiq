import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProductDetail } from "@/components/product/ProductDetail";
import { ProductRail } from "@/components/product/ProductRail";
import { RecentlyViewed, TrackView } from "@/components/product/RecentlyViewed";
import { Crumbs, SectionHead } from "@/components/ui/Section";
import { getCatalog, getShipping } from "@/lib/catalog";
import { categoryLabel } from "@/lib/labels";
import { productQuery } from "@/lib/queries";

type Props = { params: Promise<{ locale: string; slug: string }> };

const load = cache((slug: string) => productQuery(slug).queryFn());

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = await load(slug).catch(() => null);
  if (!p) return {};
  return { title: p.name, description: locale === "ar" && p.descriptionAr ? p.descriptionAr : p.description };
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const product = await load(slug);
  if (!product) notFound();
  const [t, n, cats, catalog, rates] = await Promise.all([
    getTranslations("product"), getTranslations("nav"), getTranslations("categories"), getCatalog(), getShipping(),
  ]);
  const others = (catalog ?? []).filter((p) => p.id !== product.id);
  const related = others.filter((p) => p.category === product.category).slice(0, 8);
  const pairs = others.filter((p) => p.category !== product.category).slice(0, 8);
  const label = categoryLabel(cats, product.category);

  return (
    <>
      <div className="wrap pt-5">
        <Crumbs items={[{ label: n("home"), href: "/" }, { label, href: `/category/${product.category}` }, { label: product.name }]} />
        <div className="mt-5"><ProductDetail key={product.id} product={product} categoryLabel={label} rates={rates} /></div>
      </div>
      {pairs.length > 0 && (
        <section className="wrap mt-24"><SectionHead title={t("pairs")} /><div className="mt-8"><ProductRail products={pairs} /></div></section>
      )}
      {related.length > 0 && (
        <section className="wrap mt-24">
          <SectionHead title={t("related")} href={`/category/${product.category}`} cta={t("viewAll")} />
          <div className="mt-8"><ProductRail products={related} /></div>
        </section>
      )}
      <RecentlyViewed exclude={product.slug} />
      <TrackView slug={product.slug} />
    </>
  );
}
