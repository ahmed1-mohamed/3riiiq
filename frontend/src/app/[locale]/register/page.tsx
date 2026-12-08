import { setRequestLocale } from "next-intl/server";
import { AuthForm } from "@/components/AuthForm";
import { titleFrom } from "@/lib/metadata";

export const generateMetadata = titleFrom("auth", "registerTitle");

export default async function Register({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ next?: string }> }) {
  setRequestLocale((await params).locale);
  const { next } = await searchParams;
  return <AuthForm mode="register" next={next} />;
}
