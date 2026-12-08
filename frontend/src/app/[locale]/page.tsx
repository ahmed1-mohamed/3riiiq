import { ArrowUpRight, Banknote, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FaInstagram, FaWhatsapp } from "react-icons/fa6";
import { GarmentArt, kindOf } from "@/components/GarmentArt";
import { BuildSet } from "@/components/home/BuildSet";
import { Hero } from "@/components/home/Hero";
import { ShippingCheck } from "@/components/home/ShippingCheck";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductRail } from "@/components/product/ProductRail";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";
import { Reveal } from "@/components/Reveal";
import { SectionHead } from "@/components/ui/Section";
import { Empty } from "@/components/ui/State";
import { Link } from "@/i18n/navigation";
import { categoriesOf, COLLECTIONS, getCatalog, getShipping, type CollectionSlug } from "@/lib/catalog";
import { colorHex, SOCIAL } from "@/lib/format";
import { categoryLabel, colorName } from "@/lib/labels";

const BENEFITS = [[Banknote, "b1"], [ShieldCheck, "b2"], [Truck, "b3"], [PackageCheck, "b4"]] as const;
const SEASON_ART = [["hoodie", "Olive"], ["oversized", "Sand"], ["zip", "Charcoal"]] as const;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, col, cats, common, cn, catalog, rates] = await Promise.all([
    getTranslations("home"), getTranslations("collections"), getTranslations("categories"), getTranslations("common"), getTranslations("colorNames"), getCatalog(), getShipping(),
  ]);
  const products = catalog ?? [];
  const categories = categoriesOf(products);
  const tops = products.filter((p) => p.category !== "sweatpants");
  const bottoms = products.filter((p) => p.category === "sweatpants");
  const colors = [...new Set(products.flatMap((p) => p.variants.filter((v) => v.stock > 0).map((v) => v.color)))].sort();
  const value = products.filter(COLLECTIONS["under-1300"].match);
  const collectionSlugs = (Object.keys(COLLECTIONS) as CollectionSlug[]).filter((s) => products.some(COLLECTIONS[s].match));

  return (
    <>
      <h1 className="sr-only">3Riq. {t("h1")}</h1>
      <Hero />

      <ul className="wrap grid grid-cols-2 border-b border-border md:grid-cols-4">
        {BENEFITS.map(([Icon, k]) => (
          <li key={k} className="flex items-center gap-3 py-5 pe-3">
            <Icon size={26} strokeWidth={1.2} className="shrink-0" />
            <span><strong className="block text-sm">{t(`${k}t`)}</strong><span className="text-xs text-muted-foreground">{t(`${k}d`)}</span></span>
          </li>
        ))}
      </ul>

      {catalog === null && <Empty title={common("offlineTitle")} body={common("loadError")} />}
      {catalog?.length === 0 && <Empty title={common("emptyCatalog")} />}

      {categories.length > 0 && (
        <section className="wrap mt-20">
          <SectionHead eyebrow={t("catEyebrow")} title={t("catTitle")} href="/shop" cta={t("all")} />
          <div className="mt-8 grid grid-cols-2 gap-3 md:gap-5">
            {categories.map((c) => {
              const inCategory = products.filter((p) => p.category === c);
              return (
                <Reveal key={c}>
                  <Link href={`/category/${c}`} className="group relative block aspect-[3/4] overflow-hidden bg-tile md:aspect-[5/4]">
                    <GarmentArt kind={kindOf(inCategory[0])} color={inCategory[0].variants[0]?.color ?? "Black"} className="absolute inset-0 h-full w-full p-4 transition-transform duration-700 group-hover:scale-105" />
                    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/70 to-transparent p-4 pt-16 text-white md:p-6">
                      <span>
                        <span className="display block text-2xl md:text-5xl">{categoryLabel(cats, c)}</span>
                        <span className="text-xs text-white/80">{t("pieces", { n: inCategory.length })}</span>
                      </span>
                      <ArrowUpRight className="rtl:-scale-x-100" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="wrap mt-24">
          <SectionHead eyebrow={t("newEyebrow")} title={t("newTitle")} href="/shop" cta={t("all")} />
          <div className="mt-8"><ProductRail products={products.slice(0, 8)} markNew /></div>
        </section>
      )}

      <section className="mt-24 bg-ink text-bone">
        <Reveal className="wrap grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="eyebrow !text-bone/60">{t("seasonEyebrow")}</p>
            <h2 className="display mt-4 text-5xl md:text-7xl">{t("seasonTitle")}</h2>
            <p className="mt-6 max-w-md leading-relaxed text-bone/70">{t("seasonBody")}</p>
            <Link href="/collections/winter" className="btn btn-light mt-8">{t("seasonCta")}</Link>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {SEASON_ART.map(([k, c], i) => (
              <div key={k} className={`aspect-[3/5] bg-tile ${i === 1 ? "-translate-y-5" : ""}`}><GarmentArt kind={k} color={c} className="h-full w-full" /></div>
            ))}
          </div>
        </Reveal>
      </section>

      {tops.length > 0 && bottoms.length > 0 && (
        <section className="wrap mt-24 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4 lg:pt-8">
            <p className="eyebrow">{t("setEyebrow")}</p>
            <h2 className="display mt-3 text-4xl md:text-6xl">{t("setTitle")}</h2>
            <p className="mt-5 max-w-sm leading-relaxed text-muted-foreground">{t("setBody")}</p>
          </div>
          <div className="lg:col-span-8"><BuildSet tops={tops} bottoms={bottoms} /></div>
        </section>
      )}

      {collectionSlugs.length > 0 && (
        <section className="wrap mt-24">
          <SectionHead eyebrow={t("colEyebrow")} title={t("colTitle")} href="/collections" cta={t("all")} />
          <div className="mt-8 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
            {collectionSlugs.map((s) => (
              <Reveal key={s}>
                <Link href={`/collections/${s}`} className="zoom-card flex aspect-[3/4] flex-col justify-end p-4 text-white md:p-6" style={{ "--tone": COLLECTIONS[s].tone } as React.CSSProperties}>
                  <span className="display text-2xl md:text-3xl">{col(`${s}.title`)}</span>
                  <span className="mt-2 hidden text-sm text-white/75 sm:block">{col(`${s}.body`)}</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {colors.length > 0 && (
        <section className="wrap mt-24 text-center">
          <p className="eyebrow">{t("colorEyebrow")}</p>
          <h2 className="display mt-3 text-4xl md:text-6xl">{t("colorTitle")}</h2>
          <ul className="mt-10 flex flex-wrap justify-center gap-6 md:gap-10">
            {colors.map((c) => (
              <li key={c}>
                <Link href={`/shop?color=${encodeURIComponent(c)}`} className="group flex flex-col items-center gap-3 text-sm">
                  <span className="h-20 w-20 rounded-full border border-ink/15 shadow-inner transition-transform duration-500 group-hover:scale-110 md:h-28 md:w-28" style={{ background: colorHex(c) }} />{colorName(cn, c)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {value.length > 0 && (
        <section className="wrap mt-24">
          <SectionHead eyebrow={t("valueEyebrow")} title={t("valueTitle")} href="/collections/under-1300" cta={t("all")} />
          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-x-5">
            {value.slice(0, 4).map((p) => (<ProductCard key={p.id} product={p} defaultColor={p.variants.at(-1)?.color} />))}
          </div>
        </section>
      )}

      <section className="wrap mt-24 grid gap-3 md:grid-cols-2 md:gap-5">
        <Reveal className="min-w-0 bg-clay p-8 text-white md:p-14">
          <p className="text-xs uppercase tracking-[0.2em] text-white/70 rtl:tracking-normal">{t("warrantyEyebrow")}</p>
          <h2 className="display mt-4 text-3xl lg:text-5xl">{t("warrantyTitle")}</h2>
          <p className="mt-5 max-w-md leading-relaxed text-white/85">{t("warrantyBody")}</p>
          <Link href="/returns" className="btn btn-outline-light mt-8">{t("warrantyCta")}</Link>
        </Reveal>
        {rates.length > 0 && (
          <Reveal className="min-w-0 bg-card p-8 md:p-14">
            <p className="eyebrow">{t("shipEyebrow")}</p>
            <h2 className="display mt-4 text-3xl lg:text-5xl">{t("shipTitle", { n: rates.length })}</h2>
            <div className="mt-8"><ShippingCheck rates={rates} /></div>
            <Link href="/shipping" className="u-link text-sm underline">{t("shipCta")}</Link>
          </Reveal>
        )}
      </section>

      <section className="wrap mt-24">
        <div className="grid border-t border-ink md:grid-cols-3">
          {([1, 2, 3] as const).map((n) => (
            <Reveal key={n} delay={n * 80} className="border-b border-border py-10 md:border-b-0 md:pe-10">
              <span className="text-xs tabular-nums text-muted-foreground" dir="ltr">0{n}</span>
              <h3 className="display mt-5 text-2xl md:text-3xl">{t(`p${n}t`)}</h3>
              <p className="mt-4 max-w-xs leading-relaxed text-muted-foreground">{t(`p${n}d`)}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <RecentlyViewed />

      <section className="wrap mt-24">
        <div className="flex flex-col items-center bg-card px-6 py-16 text-center">
          <h2 className="display text-3xl md:text-5xl">{t("followTitle")}</h2>
          <p className="mt-4 max-w-md text-muted-foreground">{t("followBody")}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" className="btn"><FaInstagram />Instagram</a>
            {SOCIAL.whatsapp
              ? <a href={`https://wa.me/${SOCIAL.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost"><FaWhatsapp />WhatsApp</a>
              : <Link href="/contact" className="btn btn-ghost">{t("contact")}</Link>}
          </div>
        </div>
      </section>
    </>
  );
}
