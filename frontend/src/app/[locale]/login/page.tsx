import { setRequestLocale } from "next-intl/server";
import { AuthForm } from "@/components/AuthForm";
import { titleFrom } from "@/lib/metadata";

export const generateMetadata = titleFrom("auth", "loginTitle");

export default async function Login({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ next?: string; expired?: string }> }) {
  setRequestLocale((await params).locale);
  const { next, expired } = await searchParams;
  return <AuthForm mode="login" next={next} expired={expired === "1"} />;
}
