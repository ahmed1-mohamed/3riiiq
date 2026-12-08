import { KeyRound } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Empty } from "@/components/ui/State";
import { titleFrom } from "@/lib/metadata";

export const generateMetadata = titleFrom("forgot", "title");

export default async function ForgotPassword({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("forgot");
  return <Empty title={t("title")} body={t("body")} href="/contact" cta={t("cta")} icon={<KeyRound strokeWidth={1.3} />} />;
}
