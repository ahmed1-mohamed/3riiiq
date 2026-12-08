import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CancelOrder } from "@/components/account/CancelOrder";
import { formatDate, Receipt, StatusPill, Tracking } from "@/components/account/OrderBits";
import { Link } from "@/i18n/navigation";
import { govLabel } from "@/lib/governorates";
import { loadOrder } from "@/lib/order";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "orders" });
  return { title: t("order"), robots: { index: false } };
}

const PAYMENT_STATUS ={ PAID: "paid", REFUNDED: "refunded", UNPAID: "unpaid" } as const;

export default async function OrderDetail({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const [{ order, accessToken }, t] = await Promise.all([loadOrder(locale, `/account/orders/${id}`, id), getTranslations("orders")]);
  return (
    <div>
      <Link href="/account/orders" className="text-sm underline">{t("back")}</Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{t("order")} <span dir="ltr">#{order.number}</span></h1>
          <p className="text-sm text-muted-foreground">{await formatDate(order.createdAt)}</p>
        </div>
        <StatusPill status={order.status} />
      </div>
      <div className="mt-8"><Tracking status={order.status} /></div>
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <Receipt order={order} />
        <div className="border border-border p-6 text-sm">
          <p className="eyebrow">{t("deliverTo")}</p>
          <p className="mt-3 font-medium">{order.customerName}</p>
          <p dir="ltr" className="rtl:text-right">{order.phone}</p>
          <p className="mt-2 text-muted-foreground">{order.address}<br />{order.city}, {govLabel(order.governorate, locale)}</p>
          <p className="eyebrow mt-6">{t("payment")}</p>
          <p className="mt-2">{order.paymentMethod === "COD" ? t("cod") : order.paymentMethod} · {t(PAYMENT_STATUS[order.paymentStatus as keyof typeof PAYMENT_STATUS] ?? "unpaid")}</p>
        </div>
      </div>
      <div className="mt-8">
        {order.status === "PENDING" ? <CancelOrder id={order.id} token={accessToken} />
          : order.status === "CONFIRMED" || order.status === "SHIPPED"
            ? <p className="text-sm text-muted-foreground">{t("contactToChange")} <Link href="/contact" className="underline">{t("contact")}</Link></p>
            : null}
      </div>
    </div>
  );
}
