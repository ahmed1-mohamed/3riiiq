"use client";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { api } from "@/lib/api";
import { useApiError } from "@/lib/use-api-error";

export function CancelOrder({ id, token }: { id: string; token: string }) {
  const t = useTranslations("orders");
  const apiError = useApiError();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pending, start] = useTransition();

  async function cancel() {
    setBusy(true);
    try {
      await api(`/orders/${encodeURIComponent(id)}/cancel`, { method: "POST", token });
      toast.success(t("cancelled"));
    } catch (e) {
      toast.error(apiError(e));
    }
    setBusy(false);
    setConfirming(false);
    start(() => router.refresh());
  }

  if (!confirming) return <button type="button" className="btn btn-ghost" onClick={() => setConfirming(true)}>{t("cancel")}</button>;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-sm">{t("confirm")}</p>
      <button type="button" className="btn btn-sm" onClick={cancel} disabled={busy || pending}>{t("yes")}</button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(false)}>{t("keep")}</button>
    </div>
  );
}
