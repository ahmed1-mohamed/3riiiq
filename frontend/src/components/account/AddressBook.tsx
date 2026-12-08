"use client";
import { useState } from "react";
import { MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { govLabel } from "@/lib/governorates";
import { useAddresses, useHydrated, type Address } from "@/lib/storage";
import type { ShippingRate } from "@/lib/types";
import { Empty } from "../ui/State";
import { AddressFields, type AddressValues } from "./AddressFields";

const BLANK: AddressValues = { name: "", phone: "", governorate: "", city: "", address: "" };

export function AddressBook({ userId, rates }: { userId: string; rates: ShippingRate[] }) {
  const t = useTranslations("addresses");
  const locale = useLocale();
  const ready = useHydrated();
  const [list, update] = useAddresses(userId);
  const [editing, setEditing] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<AddressValues>({ defaultValues: BLANK });

  const open = (a?: Address) => { reset(a ?? BLANK); setEditing(a?.id ?? "new"); };
  const save = handleSubmit((v) => {
    const entry: Address = { id: editing === "new" || !editing ? crypto.randomUUID() : editing, name: v.name.trim(), phone: v.phone, governorate: v.governorate, city: v.city.trim(), address: v.address.trim() };
    update((prev) => (editing === "new" ? [entry, ...prev] : prev.map((a) => (a.id === entry.id ? entry : a))));
    setEditing(null);
    toast.success(t("saved"));
  });

  if (!ready) return <div className="skeleton h-40" />;
  if (editing) {
    return (
      <form onSubmit={save} noValidate className="mt-6 space-y-5">
        <AddressFields register={register} errors={errors} rates={rates} />
        <div className="flex gap-3">
          <button className="btn">{t("save")}</button>
          <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>{t("cancel")}</button>
        </div>
      </form>
    );
  }
  return (
    <div>
      <p className="text-sm text-muted-foreground">{t("deviceNote")}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {list.map((a) => (
          <div key={a.id} className="border border-border p-5 text-sm">
            <p className="font-medium">{a.name}</p>
            <p dir="ltr" className="rtl:text-right">{a.phone}</p>
            <p className="mt-2 text-muted-foreground">{a.address}<br />{a.city}, {govLabel(a.governorate, locale)}</p>
            <div className="mt-4 flex gap-4">
              <button type="button" className="underline" onClick={() => open(a)}>{t("edit")}</button>
              <button type="button" className="text-clay underline" onClick={() => update((p) => p.filter((x) => x.id !== a.id))}>{t("remove")}</button>
            </div>
          </div>
        ))}
      </div>
      {list.length === 0 && <Empty title={t("none")} icon={<MapPin strokeWidth={1.3} />} />}
      <button type="button" className="btn mt-6" onClick={() => open()}>{t("add")}</button>
    </div>
  );
}
