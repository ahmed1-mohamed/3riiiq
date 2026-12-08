"use client";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Empty } from "@/components/ui/State";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("error");
  useEffect(() => { console.error(error); }, [error]);
  return (
    <Empty title={t("title")} body={t("body")}>
      <button type="button" className="btn mt-8" onClick={reset}>{t("retry")}</button>
    </Empty>
  );
}
