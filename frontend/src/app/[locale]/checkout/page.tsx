import { getTranslations, setRequestLocale } from "next-intl/server";
import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { PageTitle } from "@/components/ui/Section";
import { getMe, getPaymentMethods } from "@/lib/api";
import { getShipping } from "@/lib/catalog";
import { titleFrom } from "@/lib/metadata";
import { authed, requireSession } from "@/lib/session";

export const generateMetadata = titleFrom("checkout", "title");

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { accessToken } = await requireSession(locale, "/checkout");
  const [user, rates, payments, t] = await Promise.all([
    authed(locale, "/checkout", () => getMe(accessToken)),
    getShipping(),
    getPaymentMethods().catch(() => ({ methods: [] })),
    getTranslations("checkout"),
  ]);
  return (
    <div className="wrap">
      <PageTitle title={t("title")} />
      <CheckoutForm rates={rates} methods={payments.methods} user={user} token={accessToken} />
    </div>
  );
}
