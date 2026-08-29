import { parsePrice } from "./text";

export type Currency = "EGP" | "USD" | "SAR" | "AED" | "KWD" | "QAR" | "BHD" | "OMR";

export interface ExchangeRates {
  USD: number;
  SAR: number;
  AED: number;
  KWD: number;
  QAR: number;
  BHD: number;
  OMR: number;
}

export const DEFAULT_RATES: ExchangeRates = {
  USD: 0.0203, // approx 1 USD = 49.3 EGP
  SAR: 0.0763, // approx 1 SAR = 13.1 EGP
  AED: 0.0745, // approx 1 AED = 13.43 EGP
  KWD: 0.00623, // approx 1 KWD = 160.5 EGP
  QAR: 0.0739, // approx 1 QAR = 13.53 EGP
  BHD: 0.00765, // approx 1 BHD = 130.7 EGP
  OMR: 0.00781, // approx 1 OMR = 128.0 EGP
};

function formatVal(val: number, lang: "ar" | "en"): string {
  const formatted = val.toFixed(2);
  if (lang === "ar") {
    return formatted
      .replace(/\./g, "٫")
      .replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[parseInt(d, 10)]);
  }
  return formatted;
}

const CURRENCY_CONFIG: Record<Currency, { ar: string; en: string; isPrefixEn?: boolean }> = {
  USD: { ar: "دولار", en: "USD", isPrefixEn: true },
  SAR: { ar: "ريال", en: "SAR" },
  AED: { ar: "درهم", en: "AED" },
  KWD: { ar: "دينار", en: "KWD" },
  QAR: { ar: "ريال", en: "QAR" },
  BHD: { ar: "دينار", en: "BHD" },
  OMR: { ar: "ريال", en: "OMR" },
  EGP: { ar: "جنيه", en: "EGP" },
};

export function formatPrice(
  amountInEgp: number | string,
  currency: Currency = "EGP",
  lang: "ar" | "en" = "ar",
  rates: ExchangeRates = DEFAULT_RATES
): string {
  const numericEgp = typeof amountInEgp === "number" ? amountInEgp : parsePrice(amountInEgp);
  if (isNaN(numericEgp)) return "";

  const config = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.EGP;
  const rate = currency === "EGP" ? 1 : (rates[currency] || DEFAULT_RATES[currency] || 1);
  const val = numericEgp * rate;

  if (lang === "ar") {
    return `${formatVal(val, "ar")} ${config.ar}`;
  }

  return config.isPrefixEn
    ? `$${formatVal(val, "en")} ${config.en}`
    : `${formatVal(val, "en")} ${config.en}`;
}

export async function fetchExchangeRates(): Promise<ExchangeRates> {
  try {
    const cached = localStorage.getItem("exchangeRatesCache");
    if (cached) {
      const { timestamp, rates } = JSON.parse(cached);
      if (Date.now() - timestamp < 3600000 && rates && rates.USD) {
        return rates;
      }
    }
  } catch {
    // Ignore cache parse error
  }

  try {
    const res = await fetch("https://open.er-api.com/v6/latest/EGP", {
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.rates) {
        const rates: ExchangeRates = {
          USD: data.rates.USD || DEFAULT_RATES.USD,
          SAR: data.rates.SAR || DEFAULT_RATES.SAR,
          AED: data.rates.AED || DEFAULT_RATES.AED,
          KWD: data.rates.KWD || DEFAULT_RATES.KWD,
          QAR: data.rates.QAR || DEFAULT_RATES.QAR,
          BHD: data.rates.BHD || DEFAULT_RATES.BHD,
          OMR: data.rates.OMR || DEFAULT_RATES.OMR,
        };
        try {
          localStorage.setItem("exchangeRatesCache", JSON.stringify({ timestamp: Date.now(), rates }));
        } catch {}
        return rates;
      }
    }
  } catch {
    // Silent fallback to default rates
  }
  return DEFAULT_RATES;
}
