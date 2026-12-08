"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import { useCart } from "@/providers/CartProvider";

const CartDrawer = dynamic(() => import("./CartDrawer").then((m) => m.CartDrawer), { ssr: false });

export function LazyCartDrawer() {
  const { drawer } = useCart();
  const [used, setUsed] = useState(false);
  if (drawer && !used) setUsed(true);
  return used ? <CartDrawer /> : null;
}
