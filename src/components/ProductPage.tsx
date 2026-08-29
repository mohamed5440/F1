import { useState } from "react";
import { ChevronDown, Star, Minus, Plus, ShoppingBag, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import sidrHoney from "../assets/images/product_sidr_honey_1785393136889.jpg";
import { ProductType } from "../types";
import { getTranslatedString, translatePrice } from "../translations";
import { parsePrice, handleImageError } from "../utils/text";

import { Currency, ExchangeRates } from "../utils/currency";

interface ProductPageProps {
  product?: ProductType;
  onAddToCart?: (
    product: ProductType,
    quantity: number,
    purchaseType: "subscribe" | "one-time"
  ) => void;
  lang: "ar" | "en";
  currency?: Currency;
  exchangeRates?: ExchangeRates;
}

const ACCORDIONS = [
  {
    title: "المكونات والمصدر",
    content: "منتجات أورجانيك طبيعية ١٠٠٪ مستخرجة من أجود مناحل العسل النقي وأرقى مزارع التمور المعتمدة. خالية تماماً من السكريات المصنعة والمواد الحافظة.",
    defaultOpen: true,
  },
  {
    title: "طريقة الاستخدام والتخزين",
    content: "يؤخذ ملعقة طعام من العسل صباحاً على الريق أو يمزج مع الماء الدافئ. يحفظ في مكان جاف وبارد بعيداً عن أضواء الشمس المباشرة.",
    defaultOpen: false,
  },
  {
    title: "الشحن والاسترجاع",
    content: "شحن مجاني للطلبات الكبيرة. تغليف آمن وضمان جودة واسترداد خلال ١٤ يوماً إذا لم تكن راضياً تماماً.",
    defaultOpen: false,
  },
];

export default function ProductPage({ product, onAddToCart, lang, currency, exchangeRates }: ProductPageProps) {
  const [quantity, setQuantity] = useState(1);
  const [purchaseType, setPurchaseType] = useState<"one-time" | "subscribe">("subscribe");
  const [openAccordion, setOpenAccordion] = useState<number | null>(0);

  const displayProduct = product || {
    id: 1,
    name: "عسل سدر جبيلي فاخر",
    price: "٣٨٫٠٠ جنيه",
    image: sidrHoney,
    description: "عسل سدر طبيعي جبيلي نقي ١٠٠٪ يستخرج من زهور السدر العطرية، غني بمضادات الأكسدة والمعادن لدعم المناعة والطاقة اليومية.",
    badge: "الأكثر مبيعاً",
  };

  const toggleAccordion = (index: number) => {
    setOpenAccordion((prev) => (prev === index ? null : index));
  };

  const handleAddAction = () => {
    if (onAddToCart) {
      onAddToCart(displayProduct, quantity, purchaseType);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full"
      id="product-detail-view"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8 md:pt-10 pb-16">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8 lg:gap-12 items-start">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="w-full md:w-1/2 lg:w-1/2 md:sticky md:top-24"
          >
            <div className="rounded-2xl overflow-hidden bg-gray-100 aspect-square w-full relative">
              <img
                id={`product-img-${displayProduct.id}`}
                src={displayProduct.image}
                alt={displayProduct.name}
                onError={handleImageError}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </motion.div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, x: lang === 'ar' ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="w-full md:w-1/2 lg:w-1/2 flex flex-col justify-start"
          >
            {/* Badges & Rating */}
            <div className="flex items-center gap-3 mb-3">
              <span id="product-badge" className="bg-brio-lime text-brio-green-dark px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                {getTranslatedString(displayProduct.badge || "الأكثر مبيعاً", lang)}
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-4 h-4 fill-brio-orange text-brio-orange" />
                ))}
                <span className="text-xs sm:text-sm font-medium opacity-70 ms-1.5">
                  {lang === 'en' ? "(128 reviews)" : "(١٢٨ مراجعة)"}
                </span>
              </div>
            </div>

            <h1 id="product-title" className="text-2xl sm:text-3xl lg:text-4xl font-bold text-brio-green-dark mb-2">
              {getTranslatedString(displayProduct.name, lang)}
            </h1>
            <div className="relative inline-block w-fit self-start mb-4">
              <span className="absolute bottom-1 right-0 left-0 h-3 bg-brio-lime rounded-full -z-0 opacity-90"></span>
              <span id="product-price" className="relative z-10 text-xl sm:text-2xl font-extrabold text-brio-green-dark px-0.5">
                {translatePrice(displayProduct.price, lang, currency, exchangeRates)}
              </span>
            </div>

            <p id="product-description" className="text-sm sm:text-base opacity-80 leading-relaxed mb-6">
              {getTranslatedString(displayProduct.description || "مزيج يمدك بالطاقة والهضم السليم من أكثر المكونات الغذائية طبيعية وفخامة.", lang)}
            </p>

            {/* Purchase Options */}
            <div className="flex flex-col gap-3 mb-6">
              <motion.label
                whileTap={{ scale: 0.99 }}
                id="option-subscribe"
                className={`border rounded-xl p-3.5 sm:p-4 cursor-pointer transition-colors flex items-start gap-3 ${
                  purchaseType === "subscribe"
                    ? "border-brio-green-dark bg-brio-green-dark/5"
                    : "border-black/10 hover:border-black/20"
                }`}
                onClick={() => setPurchaseType("subscribe")}
              >
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                    purchaseType === "subscribe" ? "border-brio-green-dark" : "border-black/30"
                  }`}
                >
                  {purchaseType === "subscribe" && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-2.5 h-2.5 bg-brio-green-dark rounded-full" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-0.5">
                    <span className="font-bold text-xs sm:text-sm">{lang === 'ar' ? 'اشتراك شهري (وفر ٢٠٪)' : 'Monthly Subscription (Save 20%)'}</span>
                    <span className="font-bold text-xs sm:text-sm text-brio-orange">
                      {translatePrice((parsePrice(displayProduct.price) * 0.8).toFixed(2) + " جنيه", lang, currency, exchangeRates)}
                    </span>
                  </div>
                  <p className="text-xs opacity-75 mb-1.5">
                    {lang === 'ar' ? 'توصيل تلقائي كل ٣٠ يوم. يمكنك الإلغاء متى شئت.' : 'Auto-delivery every 30 days. Cancel anytime.'}
                  </p>
                  {purchaseType === "subscribe" && (
                    <motion.div initial={{ opacity: 0, y: -2 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-1.5 text-xs font-bold text-brio-orange">
                      <Check className="w-3.5 h-3.5" /> {lang === 'ar' ? 'توصيل مجاني دائماً' : 'Always Free Delivery'}
                    </motion.div>
                  )}
                </div>
              </motion.label>

              <motion.label
                whileTap={{ scale: 0.99 }}
                id="option-one-time"
                className={`border rounded-xl p-3.5 sm:p-4 cursor-pointer transition-colors flex items-start gap-3 ${
                  purchaseType === "one-time"
                    ? "border-brio-green-dark bg-brio-green-dark/5"
                    : "border-black/10 hover:border-black/20"
                }`}
                onClick={() => setPurchaseType("one-time")}
              >
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                    purchaseType === "one-time" ? "border-brio-green-dark" : "border-black/30"
                  }`}
                >
                  {purchaseType === "one-time" && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-2.5 h-2.5 bg-brio-green-dark rounded-full" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-xs sm:text-sm">{lang === 'ar' ? 'شراء لمرة واحدة' : 'One-time Purchase'}</span>
                    <span className="font-bold text-xs sm:text-sm">{translatePrice(displayProduct.price, lang, currency, exchangeRates)}</span>
                  </div>
                </div>
              </motion.label>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6 w-full items-stretch">
              <div className="flex items-center justify-between border border-black/10 rounded-full px-4 py-3 sm:py-3.5 w-full bg-[#fbfbf9]">
                <motion.button
                  whileTap={{ scale: 0.8 }}
                  id="btn-qty-plus"
                  onClick={() => setQuantity(quantity + 1)}
                  className="text-brio-green-dark hover:text-brio-orange transition-colors p-1 flex items-center justify-center cursor-pointer"
                  aria-label="زيادة الكمية"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </motion.button>
                <span id="quantity-display" className="font-bold text-base sm:text-lg text-brio-green-dark select-none">{quantity}</span>
                <motion.button
                  whileTap={{ scale: 0.8 }}
                  id="btn-qty-minus"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="text-brio-green-dark hover:text-brio-orange transition-colors p-1 flex items-center justify-center cursor-pointer"
                  aria-label="إنقاص الكمية"
                >
                  <Minus className="w-4 h-4 stroke-[2.5]" />
                </motion.button>
              </div>
              <button
                id="add-to-cart-submit"
                onClick={handleAddAction}
                className="w-full text-white rounded-full font-bold px-4 sm:px-6 py-3 sm:py-3.5 text-sm sm:text-base flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap bg-[#ff5e43] hover:bg-[#f04f34]"
              >
                <span>{getTranslatedString("إضافة", lang)}</span>
                <ShoppingBag className="w-4 h-4 shrink-0" />
              </button>
            </div>

            {/* Accordions */}
            <div className="border-t border-black/5">
              {ACCORDIONS.map((acc, i) => {
                const isOpen = openAccordion === i;
                return (
                  <div key={i} className="border-b border-black/5">
                    <button
                      id={`accordion-btn-${i}`}
                      type="button"
                      onClick={() => toggleAccordion(i)}
                      className={`w-full flex justify-between items-center font-bold text-sm sm:text-base cursor-pointer py-4 ${lang === 'ar' ? 'text-right' : 'text-left'} text-brio-green-dark hover:text-brio-orange transition-colors`}
                    >
                      <span>{lang === 'ar' ? acc.title : (i===0 ? 'Ingredients & Source' : i===1 ? 'Usage & Storage' : 'Shipping & Returns')}</span>
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronDown className="w-5 h-5 opacity-70" />
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <div className={`text-opacity-80 pb-3.5 opacity-80 leading-relaxed text-xs sm:text-sm ${lang === 'en' ? 'text-left' : 'text-right'}`}>
                            {lang === 'ar' ? acc.content : (
                              i===0 ? '100% natural organic products extracted from the finest pure honey apiaries and premium certified date farms. Completely free of processed sugars and preservatives.'
                              : i===1 ? 'Take one tablespoon of honey in the morning on an empty stomach or mixed with warm water. Store in a dry, cool place away from direct sunlight.'
                              : 'Free shipping for large orders. Secure packaging, quality guarantee, and 14-day return policy if not completely satisfied.'
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

