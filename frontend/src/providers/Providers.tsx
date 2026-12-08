"use client";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import { CartProvider } from "./CartProvider";
import { CartSync } from "./CartSync";
import { ReactQueryProvider } from "./ReactQueryProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ReactQueryProvider>
        <CartProvider>
          <CartSync />
          {children}
          <Toaster position="top-center" toastOptions={{ style: { borderRadius: 2, background: "var(--ink)", color: "var(--bone)", border: "none" } }} />
        </CartProvider>
      </ReactQueryProvider>
    </SessionProvider>
  );
}
