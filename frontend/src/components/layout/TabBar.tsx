"use client";
import { Heart, Home, LayoutGrid, ShoppingBag, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useCart } from "@/providers/CartProvider";

export function TabBar() {
  const t = useTranslations("nav");
  const path = usePathname();
  const { count } = useCart();
  if (/^\/(product|checkout|admin)/.test(path)) return null;
  const tabs = [
    { href: "/", label: t("home"), Icon: Home },
    { href: "/shop", label: t("shop"), Icon: LayoutGrid },
    { href: "/wishlist", label: t("wishlist"), Icon: Heart },
    { href: "/cart", label: t("cart"), Icon: ShoppingBag },
    { href: "/account", label: t("account"), Icon: User },
  ];
  return (
    <>
      <div className="h-16 md:hidden" aria-hidden />
      <nav className="tabbar md:hidden">
        {tabs.map(({ href, label, Icon }) => {
          const on = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`relative flex flex-1 flex-col items-center gap-1 py-2 text-[10px] ${on ? "text-ink" : "text-muted-foreground"}`}>
              <Icon size={20} strokeWidth={on ? 2 : 1.4} />{label}
              {href === "/cart" && count > 0 && <span className="badge !end-[22%] !top-0.5">{count}</span>}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
