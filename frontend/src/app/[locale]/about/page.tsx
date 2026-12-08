import { getTranslations, setRequestLocale } from "next-intl/server";
import { GarmentArt } from "@/components/GarmentArt";
import { Reveal } from "@/components/Reveal";
import { Link } from "@/i18n/navigation";
import { titleFrom } from "@/lib/metadata";

export const generateMetadata = titleFrom("nav", "story");

export default async function About({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("story");
  return (
    <>
      <section className="bg-ink text-bone">
        <div className="wrap grid items-center gap-8 py-16 md:grid-cols-2 md:py-24">
          <div>
            <h1 className="display text-5xl md:text-8xl">{t("title")}</h1>
            <p className="mt-8 max-w-lg text-lg leading-relaxed text-bone/75">{t("lead")}</p>
          </div>
          <div className="mx-auto aspect-[4/5] w-full max-w-sm bg-tile"><GarmentArt kind="oversized" color="Black" className="h-full w-full p-4" /></div>
        </div>
      </section>
      <section className="wrap grid gap-4 pt-16 md:grid-cols-3">
        {([1, 2, 3] as const).map((n) => (
          <Reveal key={n} delay={n * 90} className="bg-card p-8">
            <span className="text-xs text-muted-foreground" dir="ltr">0{n}</span>
            <h2 className="display mt-6 text-2xl">{t(`b${n}t`)}</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">{t(`b${n}d`)}</p>
          </Reveal>
        ))}
      </section>
      <div className="mt-12 flex justify-center"><Link href="/shop" className="btn">{t("cta")}</Link></div>
    </>
  );
}
