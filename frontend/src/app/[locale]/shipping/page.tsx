import { getTranslations, setRequestLocale } from "next-intl/server";
import { InfoPage, infoRoute } from "@/components/InfoPage";
import { getShipping } from "@/lib/catalog";
import { egp } from "@/lib/format";
import { govLabel } from "@/lib/governorates";

export const generateMetadata = infoRoute("shipping").generateMetadata;

export default async function ShippingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, rates] = await Promise.all([getTranslations("info"), getShipping()]);
  return (
    <InfoPage slug="shipping">
      {rates.length > 0 && (
        <table className="w-full text-sm">
          <thead><tr className="border-b border-ink"><th className="py-3 text-start">{t("governorate")}</th><th className="py-3 text-end">{t("fee")}</th></tr></thead>
          <tbody>
            {rates.map((r) => (
              <tr key={r.id} className="border-b border-border">
                <td className="py-2.5">{govLabel(r.governorate, locale)}</td>
                <td className="py-2.5 text-end tabular-nums">{egp(r.price, locale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </InfoPage>
  );
}
