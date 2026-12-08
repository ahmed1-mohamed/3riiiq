import { getTranslations, setRequestLocale } from "next-intl/server";
import { Preferences } from "@/components/account/Preferences";
import { Link } from "@/i18n/navigation";
import { getMe } from "@/lib/api";
import { titleFrom } from "@/lib/metadata";
import { authed, requireSession } from "@/lib/session";

export const generateMetadata = titleFrom("settings", "title");

export default async function Settings({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { accessToken } = await requireSession(locale, "/account/settings");
  const [user, t] = await Promise.all([authed(locale, "/account/settings", () => getMe(accessToken)), getTranslations("settings")]);
  const rows = [[t("name"), user.name], [t("email"), user.email], [t("phone"), user.phone ?? "-"]];
  return (
    <div>
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <h2 className="eyebrow mt-8">{t("profile")}</h2>
      <dl className="mt-3 divide-y divide-border border-y border-border">
        {rows.map(([k, v]) => (<div key={k} className="flex justify-between gap-4 py-4"><dt className="text-muted-foreground">{k}</dt><dd dir="auto">{v}</dd></div>))}
      </dl>
      <p className="mt-3 text-sm text-muted-foreground">{t("readOnly")} <Link href="/contact" className="underline">{t("contact")}</Link></p>
      <h2 className="eyebrow mb-3 mt-10">{t("preferences")}</h2>
      <Preferences />
    </div>
  );
}
