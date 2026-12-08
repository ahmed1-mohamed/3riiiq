"use client";
import { useLocale, useTranslations } from "next-intl";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { PHONE_PATTERN } from "@/lib/format";
import { govLabel } from "@/lib/governorates";
import type { ShippingRate } from "@/lib/types";
import { Field, SelectField } from "../ui/Field";

export interface AddressValues { name: string; phone: string; governorate: string; city: string; address: string }

export function AddressFields<T extends AddressValues>({ register: reg, errors: errs, rates }: { register: UseFormRegister<T>; errors: FieldErrors<T>; rates: ShippingRate[] }) {
  const t = useTranslations("checkout");
  const locale = useLocale();
  const register = reg as unknown as UseFormRegister<AddressValues>;
  const errors = errs as FieldErrors<AddressValues>;
  const min = (n: number) => ({ validate: (v: string) => v.trim().length >= n || t("tooShort", { n }) });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label={t("name")} autoComplete="name" error={errors.name?.message} {...register("name", min(2))} />
      <Field label={t("phone")} inputMode="tel" autoComplete="tel" dir="ltr" placeholder="01012345678" error={errors.phone?.message}
        {...register("phone", { required: t("badPhone"), pattern: { value: PHONE_PATTERN, message: t("badPhone") } })} />
      <SelectField label={t("governorate")} error={errors.governorate?.message} {...register("governorate", { required: t("choose") })}>
        <option value="">{t("choose")}</option>
        {rates.map((r) => (<option key={r.id} value={r.governorate}>{govLabel(r.governorate, locale)}</option>))}
      </SelectField>
      <Field label={t("city")} autoComplete="address-level2" error={errors.city?.message} {...register("city", min(2))} />
      <div className="sm:col-span-2">
        <Field label={t("address")} autoComplete="street-address" error={errors.address?.message} {...register("address", min(5))} />
      </div>
    </div>
  );
}
