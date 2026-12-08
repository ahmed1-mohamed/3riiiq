import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Listing, readQuery, type RawQuery } from "@/components/shop/Listing";
import { Crumbs, PageTitle } from "@/components/ui/Section";
import { COLLECTIONS, isCollection } from "@/lib/catalog";

type Props = { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<RawQuery> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isCollection(slug)) return {};
  const t = await getTranslations({ locale, namespace: "collections" });
  return { title: t(`${slug}.title`), description: t(`${slug}.body`) };
}

export default async function Collection({ params, searchParams }: Props) {
  const { locale, slug } = await params;
  if (!isCollection(slug)) notFound();
  setRequestLocale(locale);
  const [t, n] = await Promise.all([getTranslations("collections"), getTranslations("nav")]);
  return (
    <div className="wrap">
      <PageTitle title={t(`${slug}.title`)} body={t(`${slug}.body`)}>
        <Crumbs items={[{ label: n("home"), href: "/" }, { label: n("collections"), href: "/collections" }, { label: t(`${slug}.title`) }]} />
      </PageTitle>
      <Listing path={`/collections/${slug}`} query={readQuery(await searchParams)} match={COLLECTIONS[slug].match} />
    </div>
  );
}
