"use client";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useEgp } from "@/lib/use-egp";
import { govLabel } from "@/lib/governorates";
import type { ShippingRate } from "@/lib/types";

export function ShippingCheck({ rates }: { rates: ShippingRate[] }) {
  const money = useEgp();
  const t = useTranslations("home");
  const locale = useLocale();
  const [gov, setGov] = useState("");
  const fee = rates.find((r) => r.governorate === gov)?.price;
  return (
    <div>
      <select value={gov} onChange={(e) => setGov(e.target.value)} className="field !bg-background" aria-label={t("shipPick")}>
        <option value="">{t("shipPick")}</option>
        {rates.map((r) => (<option key={r.id} value={r.governorate}>{govLabel(r.governorate, locale)}</option>))}
      </select>
      <p className="display mt-5 min-h-12 text-4xl" aria-live="polite">{fee === undefined ? "" : money(fee)}</p>
    </div>
  );
}
