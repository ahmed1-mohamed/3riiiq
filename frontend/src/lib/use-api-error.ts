"use client";
import { useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ApiError } from "./api";
import { govLabel } from "./governorates";

type Vars = Record<string, string>;
type Rule = [RegExp, string, ((m: RegExpMatchArray, locale: string, status: (s: string) => string) => Vars)?];

const RULES: Rule[] = [
  [/^Invalid email or password/, "badLogin"],
  [/^Email already registered/, "emailTaken"],
  [/^Only pending orders can be cancelled/, "cancelOnlyPending"],
  [/^Cannot move an order from (\w+) to (\w+)/, "badTransition", (m, _l, s) => ({ from: s(m[1]), to: s(m[2]) })],
  [/^Payment method .+ is not available yet/, "paymentUnavailable"],
  [/^We do not ship to "(.+)" yet/, "noShipping", (m, l) => ({ gov: govLabel(m[1], l) })],
  [/^Your cart is empty/, "cartEmpty"],
  [/^Item not available/, "itemUnavailable"],
  [/^An item in your order is no longer available/, "itemUnavailable"],
  [/^Only (\d+) left in stock/, "onlyLeft", (m) => ({ n: m[1] })],
  [/^Not enough stock for (.+) \((.+) \/ (.+)\)/, "notEnoughStock", (m) => ({ name: m[1], size: m[2], color: m[3] })],
  [/^Send an image in the "file" field/, "imageMissing"],
  [/^Image is larger than 5 MB/, "imageTooLarge"],
  [/^Only JPG, PNG or WebP images are allowed/, "imageType"],
  [/already exists/, "duplicate"],
  [/^slug must be lowercase/, "slug"],
  [/^phone must be an Egyptian mobile number/, "phone"],
  [/^(Order|Product|Variant|Record) not found/, "notFound"],
  [/^A related record does not exist/, "related"],
  [/^Database unavailable/, "server"],
];

const BY_STATUS: Record<number, string> = { 400: "invalid", 401: "session", 403: "forbidden", 404: "notFound", 409: "duplicate", 413: "imageTooLarge", 429: "tooMany" };

export function useApiError() {
  const t = useTranslations("errors");
  const o = useTranslations("orders");
  const locale = useLocale();
  return useCallback((e: unknown) => {
    if (!(e instanceof ApiError)) return t("offline");
    for (const [re, key, vars] of RULES) {
      const m = e.message.match(re);
      if (m) return t(key, vars?.(m, locale, (s) => (o.has(s) ? o(s) : s)));
    }
    return t(BY_STATUS[e.status] ?? (e.status >= 500 ? "server" : "offline"));
  }, [t, o, locale]);
}
