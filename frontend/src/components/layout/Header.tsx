"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ChevronDown, Globe, Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useWishlist } from "@/lib/storage";
import { useCart } from "@/providers/CartProvider";
import { useLogout } from "@/providers/useLogout";
import { Logo } from "../Logo";
import { ThemeToggle } from "../ThemeToggle";
import { Drawer } from "../ui/Drawer";
import { useSwitchLocale } from "./useSwitchLocale";

const SearchPanel = dynamic(() => import("./SearchPanel").then((m) => m.SearchPanel), { ssr: false });

export interface NavData {
  categories: { value: string; label: string; count: number }[];
  collections: { value: string; label: string; tone: string }[];
}

export function Header({ categories, collections }: NavData) {
  const t = useTranslations("nav");
  const c = useTranslations("common");
  const pathname = usePathname();
  const logout = useLogout();
  const { count, setDrawer } = useCart();
  const { slugs } = useWishlist();
  const { data: session } = useSession();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [searchUsed, setSearchUsed] = useState(false);
  if (search && !searchUsed) setSearchUsed(true);
  const [mega, setMega] = useState(false);
  const [solid, setSolid] = useState(false);
  const [away, setAway] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    const on = () => {
      const y = window.scrollY;
      setSolid(y > 8);
      if (y <= 240 || y < last.current - 4) setAway(false);
      else if (y > last.current + 4) setAway(true);
      last.current = y;
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const [seen, setSeen] = useState(pathname);
  if (seen !== pathname) { setSeen(pathname); setMenu(false); setMega(false); }

  const switchLanguage = useSwitchLocale();
  const isAdmin = session?.user?.role === "ADMIN";
  const links = [
    { href: "/collections", label: t("collections") },
    ...categories.map((cat) => ({ href: `/category/${cat.value}`, label: cat.label })),
    { href: "/about", label: t("story") },
  ];

  return (
    <>
      <header onMouseLeave={() => setMega(false)} className={`hdr sticky top-0 z-40 border-b ${away && !mega ? "away" : ""} ${solid || mega ? "border-border" : "border-transparent"}`}>
        <div className="wrap grid h-16 grid-cols-[1fr_auto_1fr] items-center md:h-20 lg:flex lg:gap-8">
          <div className="flex items-center lg:hidden">
            <button type="button" className="icon-btn -ms-3" onClick={() => setMenu(true)} aria-label={t("menu")}><Menu size={22} strokeWidth={1.5} /></button>
            <button type="button" className="icon-btn" onClick={() => setSearch(true)} aria-label={t("search")}><Search size={20} strokeWidth={1.5} /></button>
          </div>
          <Link href="/" aria-label="3Riq" onMouseEnter={() => setMega(false)}><Logo /></Link>
          <nav className="hidden flex-1 items-center gap-6 whitespace-nowrap text-sm lg:flex">
            <button type="button" onMouseEnter={() => setMega(true)} onClick={() => setMega((m) => !m)} aria-expanded={mega} className="flex h-20 items-center gap-1">
              {t("shop")}<ChevronDown size={14} className={`transition-transform ${mega ? "rotate-180" : ""}`} />
            </button>
            {links.map((l) => (<Link key={l.href} href={l.href} onMouseEnter={() => setMega(false)} className="nav-link">{l.label}</Link>))}
          </nav>
          <div className="flex items-center justify-end">
            <button type="button" className="icon-btn hidden lg:flex" onClick={() => setSearch(true)} aria-label={t("search")}><Search size={20} strokeWidth={1.5} /></button>
            <button type="button" className="icon-btn hidden lg:flex" onClick={switchLanguage} aria-label={t("language")} title={t("lang")}><Globe size={20} strokeWidth={1.5} /></button>
            <span className="hidden lg:block"><ThemeToggle /></span>
            <Link href={session ? "/account" : "/login"} className="icon-btn hidden sm:flex" aria-label={session ? t("account") : t("login")} title={session ? t("account") : t("login")}><User size={20} strokeWidth={1.5} /></Link>
            <Link href="/wishlist" className="icon-btn relative" aria-label={t("wishlist")}>
              <Heart size={20} strokeWidth={1.5} />
              {slugs.length > 0 && <span className="badge">{slugs.length}</span>}
            </Link>
            <button type="button" className="icon-btn relative -me-3 lg:me-0" onClick={() => setDrawer(true)} aria-label={t("cart")}>
              <ShoppingBag size={20} strokeWidth={1.5} />
              {count > 0 && <span key={count} className="badge bump">{count}</span>}
            </button>
          </div>
        </div>
        {mega && (
          <div className="mega absolute inset-x-0 top-full hidden border-y border-border bg-background shadow-2xl lg:block">
            <div className="wrap grid grid-cols-12 gap-10 py-10">
              <div className="col-span-3">
                <p className="eyebrow">{t("categories")}</p>
                <ul className="mt-4 space-y-3">
                  <li><Link href="/shop" className="u-link text-lg">{t("allProducts")}</Link></li>
                  {categories.map((cat) => (<li key={cat.value}><Link href={`/category/${cat.value}`} className="u-link text-lg">{cat.label} <span className="text-xs text-muted-foreground">{cat.count}</span></Link></li>))}
                  <li><Link href="/shop?sort=newest" className="u-link text-lg">{t("new")}</Link></li>
                </ul>
              </div>
              <div className="col-span-9 grid grid-cols-4 gap-4">
                {collections.map((col) => (
                  <Link key={col.value} href={`/collections/${col.value}`} className="zoom-card flex aspect-[4/5] items-end p-4 text-white" style={{ "--tone": col.tone } as React.CSSProperties}>
                    <span className="display text-xl">{col.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      <Drawer open={menu} onClose={() => setMenu(false)} title={t("menu")} side="start" closeLabel={c("close")}>
        <nav className="px-5 pb-8">
          {[{ href: "/shop", label: t("allProducts") }, ...links, { href: "/contact", label: t("contact") }, { href: "/faq", label: t("faq") }].map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setMenu(false)} className="display block border-b border-border py-3.5 text-2xl">{l.label}</Link>
          ))}
          <div className="mt-6 space-y-1">
            {session ? (
              <>
                <Link href="/account" onClick={() => setMenu(false)} className="block py-2">{t("account")}</Link>
                {isAdmin && <Link href="/admin" onClick={() => setMenu(false)} className="block py-2 text-clay">{t("admin")}</Link>}
                <button type="button" onClick={logout} className="block py-2 text-muted-foreground">{t("logout")}</button>
              </>
            ) : (
              <Link href="/login" onClick={() => setMenu(false)} className="block py-2">{t("login")}</Link>
            )}
          </div>
          <div className="mt-6 flex items-center gap-4 border-t border-border pt-4">
            <button type="button" className="chip" onClick={switchLanguage}><Globe size={14} />{t("lang")}</button>
            <ThemeToggle />
          </div>
        </nav>
      </Drawer>
      {searchUsed && <SearchPanel open={search} onClose={() => setSearch(false)} categories={categories} />}
    </>
  );
}
