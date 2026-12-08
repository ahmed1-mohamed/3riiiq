import { useCallback } from "react";
import { useLocale } from "next-intl";
import { egp } from "./format";

export function useEgp() {
  const locale = useLocale();
  return useCallback((n: number) => egp(n, locale), [locale]);
}
