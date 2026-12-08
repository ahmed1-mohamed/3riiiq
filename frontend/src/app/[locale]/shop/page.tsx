import { getTranslations, setRequestLocale } from "next-intl/server";
import { Listing, readQuery, type RawQuery } from "@/components/shop/Listing";
import { Crumbs, PageTitle } from "@/components/ui/Section";
import { titleFrom } from "@/lib/metadata";

export const generateMetadata = titleFrom("shop", "title");

export default async function Shop({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<RawQuery> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, n] = await Promise.all([getTranslations("shop"), getTranslations("nav")]);
  return (
    <div className="wrap">
      <PageTitle title={t("title")} body={t("intro")}><Crumbs items={[{ label: n("home"), href: "/" }, { label: t("title") }]} /></PageTitle>
      <Listing path="/shop" query={readQuery(await searchParams)} />
    </div>
  );
}
