import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import Script from "next/script";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LazyCartDrawer } from "@/components/cart/LazyCartDrawer";
import { Announcement } from "@/components/layout/Announcement";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { TabBar } from "@/components/layout/TabBar";
import { routing } from "@/i18n/routing";
import { categoriesOf, COLLECTIONS, getCatalog, getShipping, type CollectionSlug } from "@/lib/catalog";
import { categoryLabel } from "@/lib/labels";
import { Providers } from "@/providers/Providers";
import "../globals.css";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-display", axes: ["wdth"], weight: "variable" });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-arabic", display: "swap" });

const themeInit = `var t=null;try{t=localStorage.getItem("3riq-theme")}catch(e){t=null}if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")`;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: { default: t("title"), template: "%s | 3Riq" },
    description: t("description"),
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    manifest: "/manifest.json",
    alternates: { languages: { ar: "/ar", en: "/en" } },
    openGraph: { siteName: "3Riq", locale: locale === "ar" ? "ar_EG" : "en_US", type: "website" },
  };
}
export const viewport: Viewport = { themeColor: "#f3efe7", width: "device-width", initialScale: 1, viewportFit: "cover" };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [catalog, rates, cats, col, common] = await Promise.all([
    getCatalog(), getShipping(), getTranslations("categories"), getTranslations("collections"), getTranslations("common"),
  ]);
  const products = catalog ?? [];
  const categories = categoriesOf(products).map((value) => ({
    value, label: categoryLabel(cats, value), count: products.filter((p) => p.category === value).length,
  }));
  const collections = (Object.keys(COLLECTIONS) as CollectionSlug[]).map((value) => ({ value, label: col(`${value}.title`), tone: COLLECTIONS[value].tone }));
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} data-scroll-behavior="smooth" className={`${archivo.variable} ${arabic.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <Script id="theme-init" strategy="beforeInteractive">{themeInit}</Script>
        <NextIntlClientProvider>
          <Providers>
            <a href="#main" className="skip">{common("skip")}</a>
            <Announcement minShipping={rates.length ? Math.min(...rates.map((r) => r.price)) : null} />
            <Header categories={categories} collections={collections} />
            <main id="main" className="flex-1">{children}</main>
            <Footer categories={categories} />
            <TabBar />
            <LazyCartDrawer />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
