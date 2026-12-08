import { Check } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { dateFormat, egp } from "@/lib/format";
import { colorName } from "@/lib/labels";
import type { Order } from "@/lib/types";

const STEPS = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"] as const;

export async function formatDate(iso: string) {
  const locale = await getLocale();
  return dateFormat(locale).format(new Date(iso));
}

export async function StatusPill({ status }: { status: string }) {
  const t = await getTranslations("orders");
  return <span className={`pill ${status === "CANCELLED" ? "pill-bad" : "pill-ok"}`}>{t(status)}</span>;
}

export async function OrderRow({ order }: { order: Order }) {
  const [t, locale] = await Promise.all([getTranslations("orders"), getLocale()]);
  return (
    <Link href={`/account/orders/${order.id}`} className="block border border-border p-5 transition-colors hover:border-ink">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">{t("order")} <span dir="ltr">#{order.number}</span></p>
        <StatusPill status={order.status} />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{await formatDate(order.createdAt)} · {t("pieces", { n: order.items.reduce((s, i) => s + i.quantity, 0) })}</p>
      <div className="mt-3 flex items-end justify-between gap-4">
        <p className="truncate text-sm">{order.items.map((i) => i.productName).join(", ")}</p>
        <p className="shrink-0 font-medium tabular-nums">{egp(order.total, locale)}</p>
      </div>
    </Link>
  );
}

export async function Tracking({ status }: { status: string }) {
  const t = await getTranslations("orders");
  if (status === "CANCELLED") return <p className="border border-clay p-4 text-clay">{t("cancelledNote")}</p>;
  const at = STEPS.indexOf(status as (typeof STEPS)[number]);
  return (
    <ol className="flex">
      {STEPS.map((s, i) => (
        <li key={s} aria-current={i === at ? "step" : undefined} className="relative flex-1 text-center">
          {i > 0 && <span className={`absolute end-1/2 top-4 h-0.5 w-full ${i <= at ? "bg-ink" : "bg-border"}`} />}
          <span className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-full border-2 ${i <= at ? "border-ink bg-ink text-bone" : "border-border bg-background"}`}>
            {i <= at ? <Check size={15} /> : <span className="text-xs">{i + 1}</span>}
          </span>
          <span className={`mt-2 block text-xs ${i <= at ? "font-medium" : "text-muted-foreground"}`}>{t(s)}</span>
        </li>
      ))}
    </ol>
  );
}

export async function Receipt({ order }: { order: Order }) {
  const [t, cn, locale] = await Promise.all([getTranslations("orders"), getTranslations("colorNames"), getLocale()]);
  return (
    <div className="bg-card p-6">
      <ul className="space-y-4">
        {order.items.map((i) => (
          <li key={i.id} className="flex justify-between gap-4 text-sm">
            <span><span className="font-medium">{i.productName}</span><span className="block text-muted-foreground">{colorName(cn, i.color)} / {i.size} × {i.quantity}</span></span>
            <span className="whitespace-nowrap tabular-nums">{egp(i.unitPrice * i.quantity, locale)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
        <div className="flex justify-between"><dt>{t("subtotal")}</dt><dd className="tabular-nums">{egp(order.subtotal, locale)}</dd></div>
        <div className="flex justify-between"><dt>{t("shipping")}</dt><dd className="tabular-nums">{egp(order.shippingFee, locale)}</dd></div>
        <div className="flex justify-between border-t border-border pt-3 text-base font-semibold"><dt>{t("total")}</dt><dd className="tabular-nums">{egp(order.total, locale)}</dd></div>
      </dl>
    </div>
  );
}
