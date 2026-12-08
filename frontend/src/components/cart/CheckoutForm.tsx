"use client";
import { useState } from "react";
import { Banknote, CreditCard, Lock, ShoppingBag } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { Link, useRouter } from "@/i18n/navigation";
import { api, ApiError } from "@/lib/api";
import { useApiError } from "@/lib/use-api-error";
import { colorHex } from "@/lib/format";
import { useEgp } from "@/lib/use-egp";
import { govLabel } from "@/lib/governorates";
import { useAddresses } from "@/lib/storage";
import type { Order, ShippingRate, User } from "@/lib/types";
import { useCart } from "@/providers/CartProvider";
import { useCartCheck } from "@/providers/useCartCheck";
import { AddressFields, type AddressValues } from "../account/AddressFields";
import { TextField } from "../ui/Field";
import { Empty } from "../ui/State";
import { useColorName } from "@/lib/use-color-name";

type Values = AddressValues & { notes: string; save: boolean };
const MAX_SAVED = 5;

export function CheckoutForm({ rates, methods, user, token }: { rates: ShippingRate[]; methods: string[]; user: User; token: string }) {
  const colorOf = useColorName();
  const money = useEgp();
  const t = useTranslations("checkout");
  const c = useTranslations("cart");
  const common = useTranslations("common");
  const apiError = useApiError();
  const locale = useLocale();
  const router = useRouter();
  const { lines, subtotal, clear, ready } = useCart();
  const check = useCartCheck();
  const [addresses, saveAddresses] = useAddresses(user.id);
  const [method, setMethod] = useState(methods[0] ?? "");
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState(false);
  const { register, handleSubmit, control, reset, getValues, formState: { errors, isSubmitting } } = useForm<Values>({
    defaultValues: { name: user.name, phone: user.phone ?? "", governorate: "", city: "", address: "", notes: "", save: true },
  });
  const gov = useWatch({ control, name: "governorate" });
  const fee = rates.find((r) => r.governorate === gov)?.price;

  const submit = handleSubmit(async (v) => {
    setError("");
    const address = { name: v.name.trim(), phone: v.phone, governorate: v.governorate, city: v.city.trim(), address: v.address.trim() };
    try {
      const order = await api<Order & { redirectUrl?: string }>("/orders", {
        method: "POST",
        token,
        body: JSON.stringify({
          customerName: address.name, phone: address.phone, governorate: address.governorate, city: address.city, address: address.address,
          notes: v.notes.trim() || undefined, paymentMethod: method,
          items: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
        }),
      });
      setPlaced(true);
      if (v.save) {
        saveAddresses((prev) => prev.some((a) => a.address === address.address && a.city === address.city)
          ? prev : [{ id: crypto.randomUUID(), ...address }, ...prev].slice(0, MAX_SAVED));
      }
      clear();
      if (order.redirectUrl) window.location.assign(order.redirectUrl);
      else router.push(`/order/${order.id}`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        router.push(`/login?expired=1&next=${encodeURIComponent(`/${locale}/checkout`)}`);
        return;
      }
      setError(apiError(e));
      check.retry();
    }
  });

  if (placed) return <p className="py-32 text-center text-muted-foreground" role="status">{t("placing")}</p>;
  if (!ready) return <div className="skeleton h-96" />;
  if (lines.length === 0) return <Empty title={c("empty")} href="/shop" cta={c("continue")} icon={<ShoppingBag strokeWidth={1.3} />} />;

  return (
    <form onSubmit={submit} noValidate className="grid gap-10 md:grid-cols-12">
      <div className="space-y-10 md:col-span-7">
        <section>
          <h2 className="step"><span>1</span>{t("customer")}</h2>
          <p className="mt-4 bg-card p-4 text-sm">{user.name} <span className="text-muted-foreground" dir="ltr">{user.email}</span></p>
        </section>
        <section>
          <h2 className="step"><span>2</span>{t("contact")}</h2>
          {addresses.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-sm text-muted-foreground">{t("saved")}</p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {addresses.map((a) => (
                  <button key={a.id} type="button" className="chip shrink-0" onClick={() => reset({ ...getValues(), ...a })}>
                    {govLabel(a.governorate, locale)} - {a.city}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="mt-4 space-y-4">
            <AddressFields register={register} errors={errors} rates={rates} />
            <TextField label={t("notes")} rows={3} {...register("notes")} />
            <label className="flex items-center gap-3 text-sm"><input type="checkbox" className="h-4 w-4 accent-[var(--ink)]" {...register("save")} />{t("saveAddress")}</label>
          </div>
        </section>
        <section>
          <h2 className="step"><span>3</span>{t("payment")}</h2>
          <div className="mt-4 space-y-2">
            {methods.map((m) => (
              <label key={m} className="flex cursor-pointer items-center gap-4 border border-border p-5 has-[:checked]:border-ink">
                <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} className="h-4 w-4 accent-[var(--ink)]" />
                {m === "COD" ? <Banknote strokeWidth={1.4} /> : <CreditCard strokeWidth={1.4} />}
                <span>
                  <span className="block font-medium">{m === "COD" ? t("cod") : m}</span>
                  {m === "COD" && <span className="text-sm text-muted-foreground">{t("codNote")}</span>}
                </span>
              </label>
            ))}
            {methods.length === 0 && <p role="alert" className="text-clay">{common("loadError")}</p>}
          </div>
        </section>
      </div>
      <aside className="md:col-span-5">
        <div className="sticky top-28 bg-card p-6">
          <div className="flex items-center justify-between">
            <p className="eyebrow">{t("summary")}</p>
            <Link href="/cart" className="text-sm underline">{t("editCart")}</Link>
          </div>
          <ul className="mt-5 max-h-64 space-y-3 overflow-y-auto text-sm">
            {lines.map((l) => (
              <li key={l.variantId} className="flex items-start justify-between gap-4">
                <span className="flex gap-3">
                  <span className="mt-1 h-3 w-3 shrink-0 rounded-full border border-ink/20" style={{ background: colorHex(l.color) }} />
                  <span>
                    {l.name} <span className="block text-muted-foreground">{colorOf(l.color)} / {l.size} × {l.quantity}</span>
                    {l.stock <= 0 && <span className="block text-clay">{c("unavailable")}</span>}
                  </span>
                </span>
                <span className="whitespace-nowrap tabular-nums">{money(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-2 border-t border-border pt-5 text-sm">
            <div className="flex justify-between"><dt>{t("subtotal")}</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
            <div className="flex justify-between"><dt>{t("shipping")}</dt><dd className="tabular-nums">{fee === undefined ? <span className="text-muted-foreground">{t("pickGov")}</span> : <span>{money(fee)}</span>}</dd></div>
            <div className="flex justify-between border-t border-border pt-4 text-lg font-semibold"><dt>{t("total")}</dt><dd className="tabular-nums">{money(subtotal + (fee ?? 0))}</dd></div>
          </dl>
          {check.blocked && <p role="alert" className="mt-4 text-sm text-clay">{c("blocked")}</p>}
          {error && <p role="alert" className="mt-4 border border-clay p-3 text-sm text-clay">{error}</p>}
          <button type="submit" className="btn mt-6 w-full" disabled={isSubmitting || check.checking || check.blocked || !method}>{isSubmitting ? t("placing") : t("place")}</button>
          <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
            <Lock size={12} />{t("agree")} <Link href="/terms" className="underline">{t("terms")}</Link>
          </p>
        </div>
      </aside>
    </form>
  );
}
