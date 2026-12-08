import { Package } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { OrderRow } from "@/components/account/OrderBits";
import { Empty } from "@/components/ui/State";
import { Link } from "@/i18n/navigation";
import { getMyOrders } from "@/lib/api";
import { titleFrom } from "@/lib/metadata";
import { authed, requireSession } from "@/lib/session";

export const generateMetadata = titleFrom("orders", "title");

export default async function Orders({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ page?: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { accessToken } = await requireSession(locale, "/account/orders");
  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);
  const [orders, t] = await Promise.all([authed(locale, "/account/orders", () => getMyOrders(accessToken, page)), getTranslations("orders")]);
  return (
    <div>
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <div className="mt-6 space-y-3">
        {orders.items.map((o) => (<OrderRow key={o.id} order={o} />))}
        {orders.items.length === 0 && <Empty title={t("none")} href="/shop" cta={t("shop")} icon={<Package strokeWidth={1.3} />} />}
      </div>
      {orders.totalPages > 1 && (
        <nav className="mt-8 flex justify-center gap-2">
          {Array.from({ length: orders.totalPages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={`/account/orders?page=${n}`} aria-current={n === page ? "page" : undefined} className="round-btn aria-[current=page]:bg-ink aria-[current=page]:text-bone">{n}</Link>
          ))}
        </nav>
      )}
    </div>
  );
}
