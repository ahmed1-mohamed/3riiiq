import type { Metadata } from "next";
import { Search } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Listing, readQuery, type RawQuery } from "@/components/shop/Listing";
import { PageTitle } from "@/components/ui/Section";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<RawQuery> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return { title: (await getTranslations({ locale, namespace: "search" }))("title"), robots: { index: false } };
}

export default async function SearchPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("search");
  const query = readQuery(await searchParams);
  return (
    <div className="wrap">
      <PageTitle title={query.q ? t("resultsFor", { q: query.q }) : t("title")} />
      <form action={`/${locale}/search`} role="search" className="relative mb-6 max-w-xl">
        <Search size={18} className="absolute start-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input key={query.q} type="search" name="q" defaultValue={query.q} placeholder={t("placeholder")} aria-label={t("title")} className="field !ps-11" />
      </form>
      <Listing path="/search" query={query} />
    </div>
  );
}
