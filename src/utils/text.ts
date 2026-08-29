import type { SyntheticEvent } from "react";

export function normalizeArabic(text: string): string {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\u064B-\u0652]/g, "")
    .trim();
}

const ARABIC_DIGITS_MAP: Record<string, string> = {
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
};

export function parsePrice(priceStr: string): number {
  if (!priceStr) return 0;
  const normalized = String(priceStr)
    .replace(/[٠-٩]/g, (d) => ARABIC_DIGITS_MAP[d] || d)
    .replace(/٫/g, ".")
    .replace(/,/g, ".");
  const match = normalized.match(/\d+(\.\d+)?/);
  if (match) {
    const val = parseFloat(match[0]);
    return isNaN(val) ? 0 : val;
  }
  return 0;
}

export const FALLBACK_IMAGE = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='400' height='400' fill='%23faf9f6'/><path d='M200 130 C170 130 150 160 150 190 C150 230 200 270 200 270 C200 270 250 230 250 190 C250 160 230 130 200 130 Z' fill='%23d6f54c' opacity='0.8'/><text x='200' y='310' font-family='sans-serif' font-size='18' font-weight='bold' fill='%230d3d2e' text-anchor='middle'>فطرة أورجانيكس</text></svg>";

export function handleImageError(e: SyntheticEvent<HTMLImageElement, Event>) {
  e.currentTarget.src = FALLBACK_IMAGE;
}

