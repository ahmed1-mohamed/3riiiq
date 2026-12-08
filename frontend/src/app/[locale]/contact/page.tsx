import { Mail } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FaInstagram, FaWhatsapp } from "react-icons/fa6";
import { PageTitle } from "@/components/ui/Section";
import { Link } from "@/i18n/navigation";
import { SOCIAL } from "@/lib/format";
import { titleFrom } from "@/lib/metadata";

export const generateMetadata = titleFrom("contact", "title");

export default async function Contact({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("contact");
  const rows = [
    { label: t("ig"), value: "@3riq.store", href: SOCIAL.instagram, Icon: FaInstagram },
    ...(SOCIAL.whatsapp ? [{ label: t("wa"), value: `+${SOCIAL.whatsapp}`, href: `https://wa.me/${SOCIAL.whatsapp}`, Icon: FaWhatsapp }] : []),
    ...(SOCIAL.email ? [{ label: t("mail"), value: SOCIAL.email, href: `mailto:${SOCIAL.email}`, Icon: Mail }] : []),
  ];
  return (
    <div className="wrap">
      <PageTitle title={t("title")} body={t("lead")} />
      <div className="grid gap-4 md:grid-cols-3">
        {rows.map(({ label, value, href, Icon }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="border border-border p-8 transition-colors hover:border-ink hover:bg-card">
            <Icon size={26} />
            <p className="eyebrow mt-6">{label}</p>
            <p className="mt-2 break-all text-lg" dir="ltr">{value}</p>
          </a>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted-foreground">{t("hours")}</p>
      <p className="mt-10 bg-card p-6">{t("faqHint")} <Link href="/faq" className="underline">{t("faqLink")}</Link></p>
    </div>
  );
}
