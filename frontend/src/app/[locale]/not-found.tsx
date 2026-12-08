import { getTranslations } from "next-intl/server";
import { Empty } from "@/components/ui/State";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return <Empty title={t("title")} body={t("body")} href="/shop" cta={t("back")} />;
}
