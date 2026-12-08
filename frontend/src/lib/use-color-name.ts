import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { colorName } from "./labels";

export function useColorName() {
  const t = useTranslations("colorNames");
  return useCallback((value: string) => colorName(t, value), [t]);
}
