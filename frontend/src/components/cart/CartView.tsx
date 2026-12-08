"use client";
import { ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useEgp } from "@/lib/use-egp";
import { useCart } from "@/providers/CartProvider";
import { useCartCheck } from "@/providers/useCartCheck";
import { Empty } from "../ui/State";
import { CartLines } from "./CartLines";

export function CartView() {
  const money = useEgp();
  const t = useTranslations("cart");
  const c = useTranslations("common");
  const { lines, count, subtotal, ready } = useCart();
  const { blocked, checking, failed, retry } = useCartCheck();
  if (!ready) return <div className="skeleton h-64" />;
  if (lines.length === 0) return <Empty title={t("empty")} body={t("emptyBody")} href="/shop" cta={t("continue")} icon={<ShoppingBag strokeWidth={1.3} />} />;
  return (
    <div className="grid gap-10 md:grid-cols-12">
      <div className="border-t border-border md:col-span-8">
        <CartLines />
        <Link href="/shop" className="u-link mt-5 inline-block text-sm underline">{t("continue")}</Link>
      </div>
      <aside className="md:col-span-4">
        <div className="sticky top-28 bg-card p-6">
          <p className="eyebrow">{t("summary")}</p>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between"><dt>{t("items", { n: count })}</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
            <div className="flex justify-between"><dt>{t("shipping")}</dt><dd className="text-muted-foreground">{t("atCheckout")}</dd></div>
            <div className="flex justify-between border-t border-border pt-4 text-lg font-semibold"><dt>{t("subtotal")}</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
          </dl>
          {blocked && <p role="alert" className="mt-4 text-sm text-clay">{t("blocked")}</p>}
          {failed && <p role="alert" className="mt-4 text-sm text-clay">{c("loadError")} <button type="button" onClick={retry} className="underline">{c("retry")}</button></p>}
          {blocked
            ? <button type="button" className="btn mt-6 w-full" disabled>{t("checkout")}</button>
            : <Link href="/checkout" className="btn mt-6 w-full" aria-busy={checking}>{t("checkout")}</Link>}
          <p className="mt-4 text-center text-xs text-muted-foreground">{t("codNote")}</p>
        </div>
      </aside>
    </div>
  );
}
