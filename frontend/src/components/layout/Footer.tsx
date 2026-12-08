import { Banknote, Mail } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { FaInstagram, FaWhatsapp } from "react-icons/fa6";
import { Link } from "@/i18n/navigation";
import { SOCIAL } from "@/lib/format";
import { Logo } from "../Logo";
import type { NavData } from "./Header";

export async function Footer({ categories }: Pick<NavData, "categories">) {
  const t = await getTranslations("footer");
  const n = await getTranslations("nav");
  const columns = [
    { title: t("shop"), links: [["/shop", n("allProducts")], ...categories.map((c) => [`/category/${c.value}`, c.label]), ["/collections", n("collections")], ["/shop?sort=newest", n("new")]] },
    { title: t("help"), links: [["/faq", n("faq")], ["/shipping", t("shipping")], ["/returns", t("returns")], ["/contact", n("contact")], ["/account/orders", t("track")]] },
    { title: t("company"), links: [["/about", n("story")], ["/privacy", t("privacy")], ["/terms", t("terms")], ["/account", n("account")], ["/wishlist", n("wishlist")]] },
  ];
  return (
    <footer className="site-footer mt-24 bg-ink text-bone">
      <div className="wrap py-14 md:py-20">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-bone/65">{t("about")}</p>
            <div className="mt-6 flex gap-3">
              <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="social"><FaInstagram size={17} /></a>
              {SOCIAL.whatsapp && <a href={`https://wa.me/${SOCIAL.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="social"><FaWhatsapp size={17} /></a>}
              {SOCIAL.email && <a href={`mailto:${SOCIAL.email}`} aria-label={SOCIAL.email} className="social"><Mail size={17} /></a>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 md:col-span-8 md:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] rtl:tracking-normal">{col.title}</p>
                <ul className="mt-4 space-y-2.5 text-sm text-bone/65">
                  {col.links.map(([href, label]) => (<li key={href}><Link href={href} className="transition-colors hover:text-bone">{label}</Link></li>))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <p className="display latin mt-14 text-[clamp(2.8rem,11vw,9rem)] text-bone/10" dir="ltr" aria-hidden>Quality. Defined.</p>
        <div className="mt-8 flex flex-col gap-4 border-t border-bone/15 pt-6 text-xs text-bone/55 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} 3Riq. {t("rights")}</p>
          <p className="flex items-center gap-2">{t("payments")}: <span className="flex items-center gap-1.5 border border-bone/25 px-2.5 py-1.5 text-bone"><Banknote size={15} />{t("cod")}</span></p>
        </div>
      </div>
    </footer>
  );
}
