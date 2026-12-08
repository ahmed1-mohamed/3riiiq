"use client";
import { ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useEgp } from "@/lib/use-egp";
import { useCart } from "@/providers/CartProvider";
import { Drawer } from "../ui/Drawer";
import { Empty } from "../ui/State";
import { CartLines } from "./CartLines";

export function CartDrawer() {
  const money = useEgp();
  const t = useTranslations("cart");
  const c = useTranslations("common");
  const { lines, count, subtotal, drawer, setDrawer } = useCart();
  const close = () => setDrawer(false);
  return (
    <Drawer open={drawer} onClose={close} title={`${t("title")} (${count})`} closeLabel={c("close")}>
      {lines.length === 0 ? (
        <div onClick={close}><Empty title={t("empty")} href="/shop" cta={t("continue")} icon={<ShoppingBag strokeWidth={1.3} />} /></div>
      ) : (
        <div className="flex min-h-full flex-col">
          <div className="flex-1 px-5"><CartLines onNavigate={close} /></div>
          <div className="sticky bottom-0 border-t border-border bg-background p-5">
            <div className="flex justify-between font-medium"><span>{t("subtotal")}</span><span className="tabular-nums">{money(subtotal)}</span></div>
            <p className="mt-1 text-xs text-muted-foreground">{t("shippingNote")}</p>
            <Link href="/checkout" onClick={close} className="btn mt-4 w-full">{t("checkout")}</Link>
            <Link href="/cart" onClick={close} className="btn btn-ghost mt-2 w-full">{t("view")}</Link>
          </div>
        </div>
      )}
    </Drawer>
  );
}
