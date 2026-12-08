"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { dateFormat } from "@/lib/format";
import { useEgp } from "@/lib/use-egp";
import { useApiError } from "@/lib/use-api-error";
import type { AdminOrder, Paged } from "@/lib/types";
import { useAdmin } from "./useAdmin";

const NEXT: Record<string, string[]> = { PENDING: ["CONFIRMED", "CANCELLED"], CONFIRMED: ["SHIPPED", "CANCELLED"], SHIPPED: ["DELIVERED"], DELIVERED: [], CANCELLED: [] };
const STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

export function AdminOrders() {
  const apiError = useApiError();
  const money = useEgp();
  const locale = useLocale();
  const t = useTranslations("admin");
  const o = useTranslations("orders");
  const { call, ready } = useAdmin();
  const [filter, setFilter] = useState("");
  const { data, isError, refetch } = useQuery({
    queryKey: ["admin", "orders", filter],
    queryFn: () => call<Paged<AdminOrder>>(`/admin/orders?pageSize=50${filter ? `&status=${filter}` : ""}`),
    enabled: ready,
  });
  const rows = data?.items ?? null;

  async function move(id: string, status: string) {
    try { await call(`/admin/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }); toast(t("updated")); await refetch(); }
    catch (e) { toast.error(apiError(e)); }
  }

  return (
    <div>
      <nav className="flex gap-5 overflow-x-auto border-b border-border pb-3 text-sm">
        {["", ...STATUSES].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`whitespace-nowrap pb-0.5 ${filter === s ? "text-ink font-medium" : "u-link text-muted-foreground"}`}>
            {s ? o(s as "PENDING") : t("all")}
          </button>
        ))}
      </nav>
      {isError ? <p className="mt-10 text-clay">{t("failed")}</p> : rows === null ? null : rows.length === 0 ? (
        <p className="mt-10 text-muted-foreground">{t("noOrders")}</p>
      ) : (
        <ul className="divide-y divide-border">
          {rows.map((r) => (
            <li key={r.id} className="grid gap-4 py-6 md:grid-cols-12">
              <div className="md:col-span-3">
                <p className="tnum text-lg" dir="ltr">#{r.number}</p>
                <p className="mt-1 text-xs text-muted-foreground">{dateFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(new Date(r.createdAt))}</p>
                <span className={`pill mt-3 ${r.status === "CANCELLED" ? "pill-bad" : "pill-ok"}`}>{o(r.status as "PENDING")}</span>
              </div>
              <div className="text-sm md:col-span-4">
                <p className="font-medium">{r.customerName}</p>
                <p className="mt-1 text-muted-foreground" dir="ltr">{r.phone}</p>
                <p className="mt-1 text-muted-foreground">{r.governorate}، {r.city}، {r.address}</p>
              </div>
              <div className="text-sm md:col-span-3">
                {r.items.map((i) => (<p key={i.id} className="text-muted-foreground" dir="ltr">{i.quantity}× {i.productName} ({i.color} / {i.size})</p>))}
                <p className="mt-2 tnum">{money(r.total)}</p>
              </div>
              <div className="flex flex-wrap items-start gap-2 md:col-span-2 md:justify-end">
                {NEXT[r.status].map((s) => (
                  <button key={s} onClick={() => move(r.id, s)} className={`btn btn-sm ${s === "CANCELLED" ? "btn-ghost" : ""}`}>{o(s as "PENDING")}</button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
