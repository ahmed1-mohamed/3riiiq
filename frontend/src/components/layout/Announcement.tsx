import { getLocale, getTranslations } from "next-intl/server";
import { egp } from "@/lib/format";

export async function Announcement({ minShipping }: { minShipping: number | null }) {
  const [t, locale] = await Promise.all([getTranslations("announce"), getLocale()]);
  const items = [t("cod"), t("warranty"), minShipping === null ? t("delivery") : `${t("from")} ${egp(minShipping, locale)}`];
  return (
    <div className="bg-ink text-[0.72rem] tracking-wide text-bone">
      <ul className="wrap flex h-9 items-center justify-center gap-8 md:justify-between">
        {items.map((s, i) => (<li key={s} className={`${i === 0 ? "" : "hidden md:block"}`}>{s}</li>))}
      </ul>
    </div>
  );
}
