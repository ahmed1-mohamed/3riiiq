import { getTranslations, setRequestLocale } from "next-intl/server";
import { AddressBook } from "@/components/account/AddressBook";
import { getShipping } from "@/lib/catalog";
import { titleFrom } from "@/lib/metadata";
import { requireSession } from "@/lib/session";

export const generateMetadata = titleFrom("addresses", "title");

export default async function Addresses({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await requireSession(locale, "/account/addresses");
  const [t, rates] = await Promise.all([getTranslations("addresses"), getShipping()]);
  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold">{t("title")}</h1>
      <AddressBook userId={session.user.id} rates={rates} />
    </div>
  );
}
