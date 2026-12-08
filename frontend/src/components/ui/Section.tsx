import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function SectionHead({ eyebrow, title, href, cta }: { eyebrow?: string; title: string; href?: string; cta?: string }) {
  return (
    <div className="flex items-end justify-between gap-6">
      <div>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 className="display text-4xl md:text-6xl">{title}</h2>
      </div>
      {href && cta && (
        <Link href={href} className="u-link flex shrink-0 items-center gap-2 pb-1 text-sm">
          {cta}<ArrowRight size={15} className="rtl:rotate-180" />
        </Link>
      )}
    </div>
  );
}

export function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  const t = useTranslations("common");
  return (
    <nav aria-label={t("breadcrumb")} className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      {items.map((c, i) => (
        <span key={c.label} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden>/</span>}
          {c.href ? <Link href={c.href} className="u-link">{c.label}</Link> : <span className="text-ink">{c.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function PageTitle({ title, body, children }: { title: string; body?: string; children?: React.ReactNode }) {
  return (
    <header className="pb-6 pt-5">
      {children}
      <h1 className="display mt-4 text-4xl md:text-7xl">{title}</h1>
      {body && <p className="mt-3 max-w-xl text-muted-foreground">{body}</p>}
    </header>
  );
}
