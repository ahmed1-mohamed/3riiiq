"use client";
import { Globe } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLogout } from "@/providers/useLogout";
import { useSwitchLocale } from "../layout/useSwitchLocale";
import { ThemeToggle } from "../ThemeToggle";

export function Preferences() {
  const t = useTranslations("settings");
  const n = useTranslations("nav");
  const switchLocale = useSwitchLocale();
  const logout = useLogout();
  return (
    <div className="divide-y divide-border border-y border-border">
      <div className="flex items-center justify-between py-4">
        <span>{t("language")}</span>
        <button type="button" className="chip" onClick={switchLocale}><Globe size={14} />{n("lang")}</button>
      </div>
      <div className="flex items-center justify-between py-4"><span>{t("theme")}</span><ThemeToggle /></div>
      <div className="flex items-center justify-between py-4"><span>{t("session")}</span><button type="button" className="chip text-clay" onClick={logout}>{n("logout")}</button></div>
    </div>
  );
}
