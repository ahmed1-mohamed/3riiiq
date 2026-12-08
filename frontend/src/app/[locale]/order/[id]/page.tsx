import type { Metadata } from "next";
import { Check } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Receipt } from "@/components/account/OrderBits";
import { Link } from "@/i18n/navigation";
import { govLabel } from "@/lib/governorates";
import { loadOrder } from "@/lib/order";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "success" });
  return { title: t("title"), robots: { index: false } };
}

export default async function Confirmation({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const [{ order }, t] = await Promise.all([loadOrder(locale, `/order/${id}`, id), getTranslations("success")]);
  return (
    <div className="mx-auto max-w-2xl px-5 pt-14">
      <div className="text-center">
        <span className="pop mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ink text-bone"><Check size={30} /></span>
        <h1 className="display mt-6 text-4xl md:text-6xl">{t("title")}</h1>
        <p className="mt-4 text-muted-foreground">{t("body")}</p>
        <p className="mt-6 text-lg">{t("number")}: <strong dir="ltr">#{order.number}</strong></p>
        <p className="mt-1 text-sm text-muted-foreground">{order.address}, {order.city}, {govLabel(order.governorate, locale)}</p>
      </div>
      <div className="mt-10"><Receipt order={order} /></div>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href={`/account/orders/${order.id}`} className="btn">{t("view")}</Link>
        <Link href="/shop" className="btn btn-ghost">{t("continue")}</Link>
      </div>
    </div>
  );
}
