import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Crumbs, PageTitle } from "./ui/Section";

interface Block { h: string; p: string }
export const HELP_PAGES = ["faq", "shipping", "returns", "privacy", "terms"] as const;
export type HelpPage = (typeof HELP_PAGES)[number];

export async function InfoPage({ slug, children }: { slug: HelpPage; children?: React.ReactNode }) {
  const [t, n] = await Promise.all([getTranslations("info"), getTranslations("nav")]);
  const blocks = t.raw(`${slug}.blocks`) as Block[];
  return (
    <div className="wrap">
      <PageTitle title={t(`${slug}.title`)} body={t(`${slug}.lead`)}><Crumbs items={[{ label: n("home"), href: "/" }, { label: t(`${slug}.title`) }]} /></PageTitle>
      <div className="grid gap-10 border-t border-border pt-8 md:grid-cols-[14rem_1fr]">
        <nav className="no-bar flex gap-2 overflow-x-auto md:flex-col">
          {HELP_PAGES.map((key) => (
            <Link key={key} href={`/${key}`} aria-current={key === slug ? "page" : undefined} className="chip shrink-0 aria-[current=page]:bg-ink aria-[current=page]:text-bone md:border-0">{t(`${key}.title`)}</Link>
          ))}
        </nav>
        <div className="max-w-2xl">
          {slug === "faq"
            ? blocks.map((b) => (<details key={b.h} className="acc"><summary>{b.h}</summary><p className="pb-5 leading-relaxed text-muted-foreground">{b.p}</p></details>))
            : blocks.map((b) => (<section key={b.h} className="mb-8"><h2 className="text-lg font-semibold">{b.h}</h2><p className="mt-2 leading-relaxed text-muted-foreground">{b.p}</p></section>))}
          {children}
          <p className="mt-10 bg-card p-5 text-sm">{t("more")} <Link href="/contact" className="font-medium underline">{n("contact")}</Link></p>
        </div>
      </div>
    </div>
  );
}

export function infoRoute(slug: HelpPage) {
  return {
    generateMetadata: async ({ params }: { params: Promise<{ locale: string }> }) => {
      const t = await getTranslations({ locale: (await params).locale, namespace: "info" });
      return { title: t(`${slug}.title`), description: t(`${slug}.lead`) };
    },
    Page: async function Page({ params }: { params: Promise<{ locale: string }> }) {
      setRequestLocale((await params).locale);
      return <InfoPage slug={slug} />;
    },
  };
}
