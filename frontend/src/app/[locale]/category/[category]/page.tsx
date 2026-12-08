import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Listing, readQuery, type RawQuery } from "@/components/shop/Listing";
import { Crumbs, PageTitle } from "@/components/ui/Section";
import { getCatalog } from "@/lib/catalog";
import { categoryLabel } from "@/lib/labels";

type Props = { params: Promise<{ locale: string; category: string }>; searchParams: Promise<RawQuery> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, category } = await params;
  return { title: categoryLabel(await getTranslations({ locale, namespace: "categories" }), decodeURIComponent(category)) };
}

export default async function Category({ params, searchParams }: Props) {
  const { locale, category: raw } = await params;
  const category = decodeURIComponent(raw);
  setRequestLocale(locale);
  const catalog = await getCatalog();
  if (catalog && !catalog.some((p) => p.category === category)) notFound();
  const [cats, n] = await Promise.all([getTranslations("categories"), getTranslations("nav")]);
  const label = categoryLabel(cats, category);
  return (
    <div className="wrap">
      <PageTitle title={label}><Crumbs items={[{ label: n("home"), href: "/" }, { label: n("shop"), href: "/shop" }, { label }]} /></PageTitle>
      <Listing path={`/category/${raw}`} query={{ ...readQuery(await searchParams), category: undefined }} category={category} />
    </div>
  );
}
