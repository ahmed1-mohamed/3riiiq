import { getTranslations, setRequestLocale } from "next-intl/server";
import { CartView } from "@/components/cart/CartView";
import { PageTitle } from "@/components/ui/Section";
import { titleFrom } from "@/lib/metadata";

export const generateMetadata = titleFrom("cart", "title");

export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("cart");
  return (<div className="wrap"><PageTitle title={t("title")} /><CartView /></div>);
}
