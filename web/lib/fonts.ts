// web/lib/fonts.ts
import localFont from "next/font/local";

const lalezar = localFont({ src: "../fonts/lalezar.woff2", variable: "--font-lalezar", display: "swap", adjustFontFallback: false });
const vazir = localFont({
  src: "../fonts/vazir.woff2",
  weight: "100 900",
  variable: "--font-vazir",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0600-06FF, U+0750-077F, U+200C-200E, U+2010-2011, U+FB50-FDFF, U+FE80-FEFC" }],
});
const vazirLatin = localFont({
  src: "../fonts/vazir-latin.woff2",
  weight: "100 900",
  variable: "--font-vazir-latin",
  display: "swap",
  adjustFontFallback: false,
  preload: false,
});

export const fontVariables = `${lalezar.variable} ${vazir.variable} ${vazirLatin.variable}`;
