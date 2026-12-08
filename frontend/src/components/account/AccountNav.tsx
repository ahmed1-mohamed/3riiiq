"use client";
import { Heart, LayoutDashboard, LogOut, MapPin, Package, Settings, Shield } from "lucide-react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useLogout } from "@/providers/useLogout";

export function AccountNav() {
  const t = useTranslations("account");
  const path = usePathname();
  const logout = useLogout();
  const { data } = useSession();
  const items = [
    { href: "/account", label: t("overview"), Icon: LayoutDashboard },
    { href: "/account/orders", label: t("orders"), Icon: Package },
    { href: "/account/addresses", label: t("addresses"), Icon: MapPin },
    { href: "/wishlist", label: t("wishlist"), Icon: Heart },
    { href: "/account/settings", label: t("settings"), Icon: Settings },
    ...(data?.user?.role === "ADMIN" ? [{ href: "/admin", label: t("admin"), Icon: Shield }] : []),
  ];
  return (
    <nav className="no-bar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-col md:gap-1 md:px-0">
      {items.map(({ href, label, Icon }) => {
        const on = href === "/account" ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined}
            className={`flex shrink-0 items-center gap-3 border px-4 py-2.5 text-sm md:border-0 ${on ? "border-ink bg-ink text-bone" : "border-border hover:bg-muted"}`}>
            <Icon size={16} />{label}
          </Link>
        );
      })}
      <button type="button" onClick={logout} className="flex shrink-0 items-center gap-3 border border-border px-4 py-2.5 text-sm text-clay md:border-0"><LogOut size={16} />{t("logout")}</button>
    </nav>
  );
}
