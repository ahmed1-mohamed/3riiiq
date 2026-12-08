"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { GarmentArt, type Kind } from "../GarmentArt";

const SLIDES: { key: "s1" | "s2" | "s3"; href: string; tone: string; art: [Kind, string][] }[] = [
  { key: "s1", href: "/collections/winter", tone: "#1d2027", art: [["oversized", "Sand"], ["pants", "Black"]] },
  { key: "s2", href: "/collections/earth-tones", tone: "#6b5f4a", art: [["zip", "Charcoal"], ["hoodie", "Olive"]] },
  { key: "s3", href: "/collections/black-edit", tone: "#8b3f29", art: [["hoodie", "Black"], ["pants", "Charcoal"]] },
];

export function Hero() {
  const t = useTranslations("hero");
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setI((n) => (n + 1) % SLIDES.length), 6500);
    return () => clearTimeout(id);
  }, [i, paused]);

  return (
    <section className="relative overflow-hidden text-white" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} aria-roledescription="carousel">
      <div className="grid">
        {SLIDES.map((s, n) => (
          <div key={s.key} inert={n !== i} className={`hero-slide col-start-1 row-start-1 ${n === i ? "on" : ""}`} style={{ "--tone": s.tone } as React.CSSProperties}>
            <div className="wrap grid min-h-[min(78svh,44rem)] items-center gap-4 pb-20 pt-8 md:grid-cols-2">
              <div className="order-2 md:order-1">
                <p className="hero-in text-xs uppercase tracking-[0.2em] text-white/70 rtl:tracking-normal">{t(`${s.key}.eyebrow`)}</p>
                <h2 className="hero-in display mt-4 text-[clamp(2.8rem,8vw,6.5rem)]">{t(`${s.key}.title`)}</h2>
                <p className="hero-in mt-5 max-w-md leading-relaxed text-white/75">{t(`${s.key}.body`)}</p>
                <div className="hero-in mt-8 flex flex-wrap gap-3">
                  <Link href={s.href} className="btn btn-light">{t(`${s.key}.cta`)}</Link>
                  <Link href="/shop" className="btn btn-outline-light">{t("all")}</Link>
                </div>
              </div>
              <div className="relative order-1 mx-auto h-[34svh] w-full max-w-xl md:order-2 md:h-[34rem]">
                <GarmentArt kind={s.art[0][0]} color={s.art[0][1]} className="hero-art absolute start-0 top-0 h-full w-[68%] drop-shadow-2xl" />
                <GarmentArt kind={s.art[1][0]} color={s.art[1][1]} className="hero-art hero-art-2 absolute bottom-0 end-0 h-[78%] w-[52%] drop-shadow-2xl" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="wrap absolute inset-x-0 bottom-6 flex gap-2">
        {SLIDES.map((s, n) => (
          <button key={s.key} type="button" onClick={() => setI(n)} aria-label={`${n + 1}`} aria-current={n === i} className="py-3">
            <span className={`block h-0.5 transition-all duration-500 ${n === i ? "w-14 bg-white" : "w-7 bg-white/35"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
