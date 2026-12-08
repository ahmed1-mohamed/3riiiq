import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

type LocaleParams = { params: Promise<{ locale: string }> };

export const titleFrom = (namespace: string, key: string) =>
  async ({ params }: LocaleParams): Promise<Metadata> => {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace });
    return { title: t(key) };
  };
