import { ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getProducts } from "@/lib/api";
import { categoriesOf, colorsOf, fetchAll, getCatalog, inStock, sizesOf } from "@/lib/catalog";
import { categoryLabel } from "@/lib/labels";
import type { Paged, Product } from "@/lib/types";
import { ProductCard } from "../product/ProductCard";
import { Empty } from "../ui/State";
import { Toolbar, type Query } from "./Filters";

const PAGE_SIZE = 12;
export type RawQuery = Record<string, string | string[] | undefined>;

export function readQuery(raw: RawQuery): Query {
  const one = (k: string) => { const v = raw[k]; return (Array.isArray(v) ? v[0] : v)?.trim() || undefined; };
  const whole = (k: string) => { const v = one(k); return v && /^\d{1,7}$/.test(v) ? v : undefined; };
  const sort = one("sort");
  return {
    q: one("q")?.slice(0, 80), category: one("category"), size: one("size"), color: one("color"),
    min: whole("min"), max: whole("max"), page: whole("page"),
    stock: one("stock") === "1" ? "1" : undefined,
    sort: sort === "price_asc" || sort === "price_desc" ? sort : undefined,
  };
}

async function load(query: Query, category?: string, match?: (p: Product) => boolean): Promise<Paged<Product>> {
  const params = new URLSearchParams();
  const set = (k: string, v?: string) => { if (v) params.set(k, v); };
  set("q", query.q); set("category", category ?? query.category); set("size", query.size); set("color", query.color);
  set("minPrice", query.min); set("maxPrice", query.max); set("sort", query.sort);
  const page = Math.max(1, Number(query.page ?? 1));
  if (match || query.stock) {
    let items = await fetchAll(params);
    if (match) items = items.filter(match);
    if (query.stock) items = items.filter(inStock);
    const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
    const current = Math.min(page, totalPages);
    return { items: items.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE), total: items.length, page: current, pageSize: PAGE_SIZE, totalPages };
  }
  params.set("page", String(page));
  params.set("pageSize", String(PAGE_SIZE));
  return getProducts(params.toString());
}

export async function Listing({ path, query, category, match }: { path: string; query: Query; category?: string; match?: (p: Product) => boolean }) {
  const [t, c, cats, catalog, data] = await Promise.all([
    getTranslations("shop"), getTranslations("common"), getTranslations("categories"), getCatalog(),
    load(query, category, match).catch(() => null),
  ]);
  if (!catalog || !data) {
    return <Empty title={c("offlineTitle")} body={c("loadError")}><Link href={path} className="btn mt-8">{c("retry")}</Link></Empty>;
  }
  const scope = catalog.filter((p) => (!category || p.category === category) && (!match || match(p)));
  const prices = scope.map((p) => p.price);
  const facets = {
    categories: category ? [] : categoriesOf(scope).map((value) => ({ value, label: categoryLabel(cats, value) })),
    sizes: sizesOf(scope),
    colors: colorsOf(scope),
    price: [prices.length ? Math.min(...prices) : 0, prices.length ? Math.max(...prices) : 0] as [number, number],
  };
  const newest = new Set(catalog.slice(0, 2).map((p) => p.id));
  const pageHref = (n: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...query, page: n > 1 ? String(n) : undefined })) if (v) q.set(k, v);
    const s = q.toString();
    return s ? `${path}?${s}` : path;
  };

  return (
    <Toolbar facets={facets} query={query} total={data.total}>
      {data.items.length === 0 ? (
        <Empty title={t("emptyTitle")} body={t("emptyBody")} href={path} cta={t("clear")} icon={<SearchX strokeWidth={1.3} />} />
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-5">
          {data.items.map((p, i) => (<ProductCard key={`${p.id}-${query.color}`} product={p} defaultColor={query.color} isNew={newest.has(p.id)} priority={i < 3} />))}
        </div>
      )}
      {data.totalPages > 1 && (
        <nav className="mt-14 flex items-center justify-center gap-2" aria-label={t("pagination")}>
          {data.page > 1 && <Link href={pageHref(data.page - 1)} className="round-btn" aria-label={c("prev")}><ChevronLeft size={18} className="rtl:rotate-180" /></Link>}
          {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={pageHref(n)} aria-current={n === data.page ? "page" : undefined} className="round-btn aria-[current=page]:bg-ink aria-[current=page]:text-bone">{n}</Link>
          ))}
          {data.page < data.totalPages && <Link href={pageHref(data.page + 1)} className="round-btn" aria-label={c("next")}><ChevronRight size={18} className="rtl:rotate-180" /></Link>}
        </nav>
      )}
    </Toolbar>
  );
}
