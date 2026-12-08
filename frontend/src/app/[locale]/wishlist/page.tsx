import { getTranslations, setRequestLocale } from "next-intl/server";
import { Wishlist } from "@/components/account/Wishlist";
import { PageTitle } from "@/components/ui/Section";
import { titleFrom } from "@/lib/metadata";

export const generateMetadata = titleFrom("wishlist", "title");

export default async function WishlistPage({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("wishlist");
  return (<div className="wrap"><PageTitle title={t("title")} /><Wishlist /></div>);
}
