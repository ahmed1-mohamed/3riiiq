import { useId } from "react";
import Image from "next/image";
import { colorHex } from "@/lib/format";
import type { Product } from "@/lib/types";

export type Kind = "hoodie" | "oversized" | "zip" | "pants";

export function kindOf(p: { slug: string; category?: string }): Kind {
  if (p.slug.includes("oversized")) return "oversized";
  if (p.slug.includes("zip")) return "zip";
  if (p.category === "sweatpants" || p.slug.includes("pants")) return "pants";
  return "hoodie";
}

export const isPhoto = (src?: string | null): src is string => !!src && (src.startsWith("/") || src.startsWith("http"));

export const ART_VIEWS = {
  full: "0 0 400 480",
  upper: "100 30 200 240",
  lower: "100 220 200 240",
} as const;
export type ArtView = keyof typeof ART_VIEWS;

const HOODIE_PARTS = [
  "M128 128 L72 330 Q70 342 82 346 L112 352 Q124 354 128 342 L158 200Z",
  "M272 128 L328 330 Q330 342 318 346 L288 352 Q276 354 272 342 L242 200Z",
  "M150 112 L128 128 L118 400 Q200 410 282 400 L272 128 L250 112 Q200 140 150 112Z",
  "M148 116 Q140 44 200 40 Q260 44 252 116 Q200 152 148 116Z",
];
const PANTS_PARTS = [
  "M134 78 L200 78 L202 160 L184 436 Q162 444 142 438 L128 250 Q124 160 134 78Z",
  "M266 78 L200 78 L198 160 L216 436 Q238 444 258 438 L272 250 Q276 160 266 78Z",
  "M138 40 L262 40 L266 80 L134 80Z",
];

export function GarmentArt({ kind, color, className = "", view = "full" }: { kind: Kind; color: string; className?: string; view?: ArtView }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const light = ["sand", "bone", "white"].includes(color.toLowerCase());
  const line = light ? "rgba(20,19,15,.28)" : "rgba(255,255,255,.14)";
  const string = light ? "#14130f" : "#e8e2d4";
  const parts = kind === "pants" ? PANTS_PARTS : HOODIE_PARTS;
  return (
    <svg viewBox={ART_VIEWS[view]} className={className} role="img" aria-label={`${color} ${kind}`}>
      <defs>
        <linearGradient id={`${id}s`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".24" />
          <stop offset=".35" stopColor="#fff" stopOpacity=".07" />
          <stop offset=".6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".3" />
        </linearGradient>
        <pattern id={`${id}f`} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill={colorHex(color)} />
          <path d="M0 0L4 4M4 0L0 4" stroke={light ? "#000" : "#fff"} strokeOpacity=".045" strokeWidth=".6" />
        </pattern>
        <radialGradient id={`${id}g`}>
          <stop offset="0" stopColor="#14130f" stopOpacity=".28" />
          <stop offset="1" stopColor="#14130f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="448" rx="150" ry="16" fill={`url(#${id}g)`} />
      <g transform={kind === "oversized" ? "translate(200 0) scale(1.14 1) translate(-200 0)" : undefined}>
        {parts.map((d) => (
          <g key={d}><path d={d} fill={`url(#${id}f)`} /><path d={d} fill={`url(#${id}s)`} /></g>
        ))}
        {kind === "pants" ? (
          <>
            <path d="M138 40 L262 40 L266 80 L134 80Z" fill="#000" opacity=".12" />
            <path d="M142 408 Q163 416 184 408 L184 436 Q162 444 142 438Z M258 408 Q237 416 216 408 L216 436 Q238 444 258 438Z" fill="#000" opacity=".16" />
            <path d="M200 80 L200 170 M148 96 Q166 130 140 152 M252 96 Q234 130 260 152" stroke={line} strokeWidth="2" fill="none" />
            <path d="M190 62 Q186 92 183 116 M210 62 Q214 92 217 116" stroke={string} strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M160 200 Q150 300 156 400 M240 200 Q250 300 244 400 M168 170 Q184 186 196 172" stroke={line} strokeWidth="1.5" fill="none" />
          </>
        ) : (
          <>
            <path d="M76 322 L120 334 M324 322 L280 334" stroke={line} strokeWidth="2" />
            <path d="M118 384 Q200 394 282 384 L282 402 Q200 412 118 402Z" fill="#000" opacity=".14" />
            <path d="M166 110 Q164 66 200 62 Q236 66 234 110 Q200 138 166 110Z" fill="#000" opacity=".4" />
            {kind === "zip" ? (
              <>
                <path d="M200 134 L200 402" stroke={line} strokeWidth="2" />
                <path d="M200 134 L200 402" stroke={string} strokeWidth="1.2" strokeDasharray="2 4" opacity=".6" />
                <rect x="196" y="140" width="8" height="18" rx="2" fill={string} opacity=".8" />
                <path d="M140 330 L142 372 M260 330 L258 372" stroke={line} strokeWidth="2" />
              </>
            ) : (
              <>
                <path d="M146 300 L254 300 L272 372 Q200 380 128 372Z" fill="none" stroke={line} strokeWidth="2" />
                <path d="M184 136 L182 198 M216 136 L218 192" stroke={string} strokeWidth="3.5" strokeLinecap="round" />
              </>
            )}
            <path d="M160 190 Q150 260 154 340 M240 190 Q250 260 246 340 M128 150 Q146 176 156 214 M272 150 Q254 176 244 214" stroke={line} strokeWidth="1.5" fill="none" opacity=".6" />
          </>
        )}
      </g>
    </svg>
  );
}

interface ArtProps {
  product: Pick<Product, "slug" | "name"> & { category?: string; images?: string[]; variants?: { color: string }[] };
  color?: string;
  index?: number;
  view?: ArtView;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function ProductArt({ product, color, index = 0, view, className = "", sizes = "(min-width:1024px) 25vw, 50vw", priority }: ArtProps) {
  const src = product.images?.[index] ?? product.images?.[0];
  if (isPhoto(src)) {
    return <Image src={src} alt={product.name} fill sizes={sizes} priority={priority} unoptimized={src.startsWith("http")} className={`object-cover ${className}`} />;
  }
  const shade = color ?? product.variants?.[0]?.color ?? "Black";
  return <GarmentArt kind={kindOf(product)} color={shade} view={view} className={`absolute inset-0 h-full w-full p-[4%] ${className}`} />;
}
