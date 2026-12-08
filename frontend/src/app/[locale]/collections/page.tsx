import { getTranslations, setRequestLocale } from "next-intl/server";
import { GarmentArt, kindOf } from "@/components/GarmentArt";
import { Crumbs, PageTitle } from "@/components/ui/Section";
import { Link } from "@/i18n/navigation";
import { COLLECTIONS, getCatalog, type CollectionSlug } from "@/lib/catalog";
import { titleFrom } from "@/lib/metadata";

export const generateMetadata = titleFrom("nav", "collections");

export default async function Collections({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, n, catalog] = await Promise.all([getTranslations("collections"), getTranslations("nav"), getCatalog()]);
  return (
    <div className="wrap">
      <PageTitle title={n("collections")} body={t("intro")}><Crumbs items={[{ label: n("home"), href: "/" }, { label: n("collections") }]} /></PageTitle>
      <div className="grid gap-4 md:grid-cols-2">
        {(Object.keys(COLLECTIONS) as CollectionSlug[]).map((s) => {
          const items = (catalog ?? []).filter(COLLECTIONS[s].match);
          return (
            <Link key={s} href={`/collections/${s}`} className="zoom-card relative flex aspect-[4/5] flex-col justify-end p-6 text-white md:aspect-[5/4] md:p-10" style={{ "--tone": COLLECTIONS[s].tone } as React.CSSProperties}>
              {items[0] && <GarmentArt kind={kindOf(items[0])} color={COLLECTIONS[s].color} className="absolute end-0 top-0 h-3/4 w-2/3 drop-shadow-2xl" />}
              <span className="relative">
                <span className="display block text-3xl md:text-5xl">{t(`${s}.title`)}</span>
                <span className="mt-2 block max-w-sm text-sm text-white/80">{t(`${s}.body`)}</span>
                <span className="mt-3 block text-xs text-white/70">{t("count", { n: items.length })}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
