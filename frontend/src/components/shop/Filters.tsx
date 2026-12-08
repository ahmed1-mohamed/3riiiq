"use client";
import { useState, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { colorHex } from "@/lib/format";
import { useEgp } from "@/lib/use-egp";
import { Drawer } from "../ui/Drawer";
import { useColorName } from "@/lib/use-color-name";

export interface Facets {
  categories: { value: string; label: string }[];
  sizes: string[];
  colors: string[];
  price: [number, number];
}
export type Query = Partial<Record<"q" | "category" | "size" | "color" | "min" | "max" | "stock" | "sort" | "page", string>>;
const FILTER_KEYS = ["category", "size", "color", "min", "max", "stock"] as const;
type FilterKey = (typeof FILTER_KEYS)[number];

export function Toolbar({ facets, query, total, children }: { facets: Facets; query: Query; total: number; children: React.ReactNode }) {
  const colorOf = useColorName();
  const money = useEgp();
  const t = useTranslations("shop");
  const c = useTranslations("common");
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);

  const apply = (patch: Query) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...query, page: undefined, ...patch })) if (v) next.set(k, v);
    const qs = next.toString();
    start(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  const toggle = (k: FilterKey, v: string) => apply({ [k]: query[k] === v ? undefined : v });
  const active = FILTER_KEYS.filter((k) => query[k]);
  const clear = () => apply(Object.fromEntries(FILTER_KEYS.map((k) => [k, undefined])));
  const chipLabel = (k: FilterKey) =>
    k === "category" ? facets.categories.find((x) => x.value === query.category)?.label ?? query.category
      : k === "stock" ? t("inStockOnly")
      : k === "min" ? `${t("from")} ${money(Number(query.min))}`
      : k === "max" ? `${t("to")} ${money(Number(query.max))}`
      : k === "color" ? colorOf(query.color!)
      : query[k];

  const panel = (
    <div className="space-y-7">
      {facets.categories.length > 1 && (
        <fieldset>
          <legend className="eyebrow">{t("category")}</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {facets.categories.map((x) => (
              <button key={x.value} type="button" aria-pressed={query.category === x.value} onClick={() => toggle("category", x.value)} className="size-chip h-10 px-4">{x.label}</button>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="eyebrow">{t("size")}</legend>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {facets.sizes.map((s) => (<button key={s} type="button" aria-pressed={query.size === s} onClick={() => toggle("size", s)} className="size-chip h-10">{s}</button>))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow">{t("color")}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {facets.colors.map((x) => (
            <button key={x} type="button" aria-pressed={query.color === x} onClick={() => toggle("color", x)} className="size-chip flex h-10 items-center gap-2 px-3">
              <span className="h-3.5 w-3.5 rounded-full border border-current/30" style={{ background: colorHex(x) }} />{colorOf(x)}
            </button>
          ))}
        </div>
      </fieldset>
      <form key={`${query.min}-${query.max}`} onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        let min = String(f.get("min") ?? "");
        let max = String(f.get("max") ?? "");
        if (min && max && Number(min) > Number(max)) [min, max] = [max, min];
        apply({ min: min || undefined, max: max || undefined });
      }}>
        <p className="eyebrow">{t("price")}</p>
        <div className="mt-3 flex items-center gap-2" dir="ltr">
          <input name="min" type="number" min={0} step={1} defaultValue={query.min ?? ""} placeholder={String(facets.price[0])} aria-label={t("min")} className="field !h-11 !px-3" />
          <span>-</span>
          <input name="max" type="number" min={0} step={1} defaultValue={query.max ?? ""} placeholder={String(facets.price[1])} aria-label={t("max")} className="field !h-11 !px-3" />
          <button className="btn !h-11 !px-4">{t("go")}</button>
        </div>
      </form>
      <label className="flex cursor-pointer items-center gap-3 text-sm">
        <input type="checkbox" className="h-4 w-4 accent-[var(--ink)]" checked={query.stock === "1"} onChange={(e) => apply({ stock: e.target.checked ? "1" : undefined })} />
        {t("inStockOnly")}
      </label>
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-20 -mx-5 flex items-center justify-between gap-3 border-y border-border bg-background px-5 py-2.5 md:static md:mx-0 md:px-0">
        <button type="button" className="chip lg:hidden" onClick={() => setOpen(true)}><SlidersHorizontal size={14} />{t("filters")}{active.length > 0 && ` (${active.length})`}</button>
        <p className="text-sm text-muted-foreground" aria-live="polite">{t("results", { n: total })}</p>
        <label className="flex items-center gap-2 text-sm">
          <span className="hidden text-muted-foreground sm:inline">{t("sort")}</span>
          <select value={query.sort ?? "newest"} onChange={(e) => apply({ sort: e.target.value === "newest" ? undefined : e.target.value })} className="h-10 border border-border bg-background px-2" aria-label={t("sort")}>
            <option value="newest">{t("newest")}</option>
            <option value="price_asc">{t("priceAsc")}</option>
            <option value="price_desc">{t("priceDesc")}</option>
          </select>
        </label>
      </div>
      {active.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {active.map((k) => (<button key={k} type="button" className="chip" onClick={() => apply({ [k]: undefined })}>{chipLabel(k)}<X size={13} /></button>))}
          <button type="button" className="text-sm underline" onClick={clear}>{t("clear")}</button>
        </div>
      )}
      <div className="mt-8 gap-10 lg:grid lg:grid-cols-[15rem_1fr]">
        <aside className="hidden lg:block">{panel}</aside>
        <div className={`min-w-0 transition-opacity ${pending ? "opacity-50" : ""}`} aria-busy={pending}>{children}</div>
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} title={t("filters")} side="bottom" closeLabel={c("close")}>
        <div className="p-5">{panel}</div>
        <div className="sticky bottom-0 flex gap-2 border-t border-border bg-background p-4">
          <button type="button" className="btn btn-ghost flex-1 !px-3" onClick={clear}>{t("clear")}</button>
          <button type="button" className="btn flex-1 !px-3" onClick={() => setOpen(false)}>{t("show", { n: total })}</button>
        </div>
      </Drawer>
    </>
  );
}
