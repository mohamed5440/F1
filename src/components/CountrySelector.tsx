import { useEffect } from "react";
import { motion } from "motion/react";
import { X, Globe } from 'lucide-react';
import { Currency } from "../utils/currency";

export type CountryCode = 'EG' | 'SA' | 'AE' | 'KW' | 'QA' | 'BH' | 'OM' | 'US' | 'OTHER';

export interface CountryInfo {
  code: CountryCode;
  nameAr: string;
  nameEn: string;
  flag: string;
  currency: Currency;
  currencyNameAr: string;
  currencyNameEn: string;
}

export const COUNTRIES: CountryInfo[] = [
  { code: 'EG', nameAr: 'مصر', nameEn: 'Egypt', flag: '🇪🇬', currency: 'EGP', currencyNameAr: 'جنيه', currencyNameEn: 'EGP' },
  { code: 'SA', nameAr: 'السعودية', nameEn: 'Saudi Arabia', flag: '🇸🇦', currency: 'SAR', currencyNameAr: 'ريال', currencyNameEn: 'SAR' },
  { code: 'AE', nameAr: 'الإمارات', nameEn: 'United Arab Emirates', flag: '🇦🇪', currency: 'AED', currencyNameAr: 'درهم', currencyNameEn: 'AED' },
  { code: 'KW', nameAr: 'الكويت', nameEn: 'Kuwait', flag: '🇰🇼', currency: 'KWD', currencyNameAr: 'دينار', currencyNameEn: 'KWD' },
  { code: 'QA', nameAr: 'قطر', nameEn: 'Qatar', flag: '🇶🇦', currency: 'QAR', currencyNameAr: 'ريال', currencyNameEn: 'QAR' },
  { code: 'BH', nameAr: 'البحرين', nameEn: 'Bahrain', flag: '🇧🇭', currency: 'BHD', currencyNameAr: 'دينار', currencyNameEn: 'BHD' },
  { code: 'OM', nameAr: 'عُمان', nameEn: 'Oman', flag: '🇴🇲', currency: 'OMR', currencyNameAr: 'ريال', currencyNameEn: 'OMR' },
  { code: 'US', nameAr: 'الولايات المتحدة', nameEn: 'United States', flag: '🇺🇸', currency: 'USD', currencyNameAr: 'دولار', currencyNameEn: 'USD' },
  { code: 'OTHER', nameAr: 'دول أخرى', nameEn: 'Other Countries', flag: '🌍', currency: 'USD', currencyNameAr: 'دولار', currencyNameEn: 'USD' },
];

interface CountrySelectorProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCountry: CountryCode | null;
  onSelectCountry: (code: CountryCode) => void;
  lang: 'ar' | 'en';
  isDismissible: boolean;
}

export default function CountrySelector({
  isOpen,
  onClose,
  selectedCountry,
  onSelectCountry,
  lang,
  isDismissible
}: CountrySelectorProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div 
      onClick={() => {
        if (isDismissible) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-hidden"
    >
      <motion.div 
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2 }}
        className="bg-white w-full max-w-lg rounded-2xl overflow-hidden max-h-[85vh] flex flex-col border border-black/10"
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
      >
        <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brio-green-light/20 flex items-center justify-center text-brio-green-dark shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-brio-green-dark">
                {lang === 'ar' ? 'اختر الدولة' : 'Select Country'}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                {lang === 'ar' ? 'يرجى تحديد دولتك لعرض الأسعار الصحيحة' : 'Please select your country to see correct prices'}
              </p>
            </div>
          </div>
          {isDismissible && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600 shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="p-4 sm:p-6 flex-1 overflow-y-auto overscroll-contain">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {COUNTRIES.map((country) => {
              const isSelected = selectedCountry === country.code;
              return (
                <button
                  key={country.code}
                  onClick={() => {
                    onSelectCountry(country.code);
                    onClose();
                  }}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-right
                    ${isSelected 
                      ? 'border-brio-green-dark bg-brio-green-light/10 text-brio-green-dark' 
                      : 'border-gray-100 hover:border-brio-green-light hover:bg-gray-50 text-gray-700'
                    }`}
                >
                  <span className="text-2xl leading-none">{country.flag}</span>
                  <span className="font-semibold text-sm sm:text-base">
                    {lang === 'ar' ? country.nameAr : country.nameEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
