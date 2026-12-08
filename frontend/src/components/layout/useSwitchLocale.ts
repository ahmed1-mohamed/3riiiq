"use client";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

export function useSwitchLocale() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  return () => router.replace(`${pathname}${window.location.search}`, { locale: locale === "ar" ? "en" : "ar" });
}
