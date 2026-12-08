"use client";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { Link } from "@/i18n/navigation";
import { api, ApiError } from "@/lib/api";
import { useApiError } from "@/lib/use-api-error";
import { PHONE_PATTERN } from "@/lib/format";
import { Field } from "./ui/Field";

interface Values { name: string; email: string; password: string; phone: string }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthForm({ mode, next, expired }: { mode: "login" | "register"; next?: string; expired?: boolean }) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const apiError = useApiError();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>();
  const reg = mode === "register";
  const target = next && next.startsWith(`/${locale}/`) ? next : `/${locale}/account`;

  const submit = handleSubmit(async (v) => {
    setError("");
    try {
      if (reg) {
        await api("/auth/register", { method: "POST", body: JSON.stringify({ email: v.email, password: v.password, name: v.name.trim(), phone: v.phone || undefined }) });
      }
      const res = await signIn("credentials", { email: v.email, password: v.password, redirect: false });
      if (!res || res.error) return setError(t("bad"));
      router.replace(target);
      router.refresh();
      await new Promise(() => {});
    } catch (e) {
      setError(e instanceof ApiError && e.status === 409 ? t("taken") : apiError(e));
    }
  });

  const nextQuery = next ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <div className="wrap grid gap-10 pt-8 md:grid-cols-2">
      <aside className="hidden flex-col justify-end bg-ink p-12 text-bone md:flex">
        <p className="display text-5xl">{t("sideTitle")}</p>
        <ul className="mt-8 space-y-3 text-bone/70">{(["side1", "side2", "side3"] as const).map((k) => (<li key={k}>{t(k)}</li>))}</ul>
      </aside>
      <div className="mx-auto w-full max-w-md py-6">
        <h1 className="display text-4xl md:text-5xl">{reg ? t("registerTitle") : t("loginTitle")}</h1>
        {expired && <p role="status" className="mt-4 border border-clay p-3 text-sm text-clay">{t("expired")}</p>}
        <form onSubmit={submit} noValidate className="mt-8 space-y-4">
          {reg && <Field label={t("name")} autoComplete="name" error={errors.name?.message} {...register("name", { validate: (v) => v.trim().length >= 2 || t("nameError") })} />}
          <Field label={t("email")} type="email" dir="ltr" autoComplete="email" error={errors.email?.message}
            {...register("email", { required: t("emailError"), pattern: { value: EMAIL, message: t("emailError") } })} />
          <div className="relative">
            <Field label={t("password")} type={show ? "text" : "password"} dir="ltr" className="field pr-12" autoComplete={reg ? "new-password" : "current-password"} error={errors.password?.message}
              hint={reg ? t("passwordHint") : undefined}
              {...register("password", { required: t("passwordRequired"), ...(reg ? { minLength: { value: 8, message: t("passwordHint") }, maxLength: { value: 72, message: t("passwordHint") } } : {}) })} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={t("showPassword")} aria-pressed={show} className="absolute right-1 top-7 flex h-[3.25rem] w-11 items-center justify-center">
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {reg && <Field label={t("phone")} inputMode="tel" dir="ltr" autoComplete="tel" placeholder="01012345678" error={errors.phone?.message}
            {...register("phone", { pattern: { value: PHONE_PATTERN, message: t("phoneError") } })} />}
          {error && <p role="alert" className="border border-clay p-3 text-sm text-clay">{error}</p>}
          <button className="btn w-full" disabled={isSubmitting}>{isSubmitting ? t("busy") : reg ? t("submitRegister") : t("submitLogin")}</button>
        </form>
        {!reg && <Link href="/forgot-password" className="mt-4 inline-block text-sm underline">{t("forgot")}</Link>}
        <p className="mt-6 border-t border-border pt-6 text-sm text-muted-foreground">
          {reg ? t("haveAccount") : t("noAccount")}{" "}
          <Link href={`${reg ? "/login" : "/register"}${nextQuery}`} className="font-medium text-ink underline">{reg ? t("submitLogin") : t("submitRegister")}</Link>
        </p>
      </div>
    </div>
  );
}
