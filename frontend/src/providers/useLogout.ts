"use client";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useLocale } from "next-intl";
import { useCart } from "./CartProvider";

export function useLogout() {
  const locale = useLocale();
  const router = useRouter();
  const { clear } = useCart();
  return async () => {
    await signOut({ redirect: false });
    clear();
    router.replace(`/${locale}`);
    router.refresh();
  };
}
