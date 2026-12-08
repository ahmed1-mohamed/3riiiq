export const dateFormat = (locale: string, opts: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) =>
  new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { timeZone: "Africa/Cairo", ...opts });

export const egp = (n: number, locale: string) => `${n.toLocaleString("en-US")} ${locale === "ar" ? "ج.م" : "EGP"}`;
export const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"];
export const MAX_LINE_QTY = 20;
export const PHONE_PATTERN = /^01[0125][0-9]{8}$/;
export const bySize = (a: string, b: string) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b);

const HEX: Record<string, string> = {
  black: "#1b1a17", sand: "#cdbea3", olive: "#5d5f45", charcoal: "#3d3e40",
  bone: "#e8e2d4", white: "#efece4", navy: "#232b3a",
};
export const colorHex = (name: string) => HEX[name.toLowerCase()] ?? "#8a8374";

export const SOCIAL = {
  instagram: "https://www.instagram.com/3riq.store",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
};
