import { Package } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { OrderRow } from "@/components/account/OrderBits";
import { Empty } from "@/components/ui/State";
import { Link } from "@/i18n/navigation";
import { getMe, getMyOrders } from "@/lib/api";
import { titleFrom } from "@/lib/metadata";
import { authed, requireSession } from "@/lib/session";

export const generateMetadata = titleFrom("account", "title");
const RECENT = 3;

export default async function Account({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { accessToken } = await requireSession(locale, "/account");
  const [[user, orders], t] = await Promise.all([
    authed(locale, "/account", () => Promise.all([getMe(accessToken), getMyOrders(accessToken, 1, RECENT)])),
    getTranslations("account"),
  ]);
  return (
    <div>
      <h1 className="text-2xl font-semibold">{t("hello", { name: user.name })}</h1>
      <p className="mt-1 text-muted-foreground" dir="ltr">{user.email}</p>
      <div className="mt-8 flex items-center justify-between">
        <h2 className="eyebrow">{t("recent")}</h2>
        {orders.total > RECENT && <Link href="/account/orders" className="text-sm underline">{t("allOrders", { n: orders.total })}</Link>}
      </div>
      <div className="mt-4 space-y-3">
        {orders.items.map((o) => (<OrderRow key={o.id} order={o} />))}
        {orders.total === 0 && <Empty title={t("noOrders")} href="/shop" cta={t("start")} icon={<Package strokeWidth={1.3} />} />}
      </div>
    </div>
  );
}
