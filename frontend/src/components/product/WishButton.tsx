"use client";
import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useWishlist } from "@/lib/storage";

export function WishButton({ slug, className = "" }: { slug: string; className?: string }) {
  const t = useTranslations("wishlist");
  const { has, toggle } = useWishlist();
  const on = has(slug);
  return (
    <button type="button" aria-pressed={on} aria-label={t(on ? "remove" : "add")} title={t(on ? "remove" : "add")}
      onClick={() => { toggle(slug); toast(t(on ? "removed" : "added")); }}
      className={`flex h-10 w-10 items-center justify-center rounded-full bg-background/90 shadow-sm backdrop-blur transition-transform hover:scale-110 active:scale-95 ${className}`}>
      <Heart size={18} strokeWidth={1.6} className={on ? "fill-clay text-clay" : ""} />
    </button>
  );
}
