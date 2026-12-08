"use client";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { getProducts } from "@/lib/api";
import { useEgp } from "@/lib/use-egp";
import { ProductArt } from "../GarmentArt";
import { Drawer } from "../ui/Drawer";

export function SearchPanel({ open, onClose, categories }: { open: boolean; onClose: () => void; categories: { value: string; label: string }[] }) {
  const money = useEgp();
  const t = useTranslations("search");
  const c = useTranslations("common");
  const router = useRouter();
  const [text, setText] = useState("");
  const [term, setTerm] = useState("");
  useEffect(() => {
    const id = setTimeout(() => setTerm(text.trim()), 250);
    return () => clearTimeout(id);
  }, [text]);
  const { data, isFetching, isError } = useQuery({
    queryKey: ["suggest", term],
    queryFn: () => getProducts(new URLSearchParams({ q: term, pageSize: "5" }).toString()),
    enabled: open && term.length >= 2,
  });

  return (
    <Drawer open={open} onClose={onClose} title={t("title")} side="top" closeLabel={c("close")}>
      <div className="mx-auto max-w-2xl px-5 pb-8 pt-5">
        <form role="search" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { onClose(); router.push(`/search?q=${encodeURIComponent(text.trim())}`); } }} className="relative">
          <Search size={18} className="absolute start-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input data-autofocus type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("placeholder")} aria-label={t("title")} className="field !ps-11" />
        </form>
        {term.length >= 2 ? (
          <div className="mt-5" aria-live="polite">
            {isError ? <p className="text-sm text-clay">{c("loadError")}</p>
              : !data ? <p className="text-sm text-muted-foreground">{c("loading")}</p>
              : data.items.length === 0 ? <p className="text-sm text-muted-foreground">{t("none", { q: term })}</p>
              : (
                <>
                  <ul className={isFetching ? "opacity-60" : ""}>
                    {data.items.map((p) => (
                      <li key={p.id}>
                        <Link href={`/product/${p.slug}`} onClick={onClose} className="flex items-center gap-4 border-b border-border py-3 hover:bg-muted">
                          <span className="relative h-16 w-14 shrink-0 overflow-hidden bg-tile"><ProductArt product={p} color={p.variants[0]?.color ?? "Black"} sizes="56px" /></span>
                          <span className="flex-1 font-medium">{p.name}</span>
                          <span className="text-sm tabular-nums">{money(p.price)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href={`/search?q=${encodeURIComponent(term)}`} onClick={onClose} className="mt-4 inline-block text-sm underline">{t("all", { n: data.total })}</Link>
                </>
              )}
          </div>
        ) : (
          <div className="mt-6">
            <p className="eyebrow">{t("popular")}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {categories.map((cat) => (<Link key={cat.value} href={`/category/${cat.value}`} onClick={onClose} className="chip">{cat.label}</Link>))}
              <Link href="/shop" onClick={onClose} className="chip">{t("everything")}</Link>
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
}
