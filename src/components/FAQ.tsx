import { useState } from "react";
import { ChevronDown, ShieldCheck, Truck, RefreshCw, MessageCircleQuestion } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import { getTranslatedString } from "../translations";

export interface FAQItem {
  id: string;
  category: "quality" | "shipping" | "subscription" | "payment";
  question: string;
  answer: string;
}

const FAQ_DATA: FAQItem[] = [
  {
    id: "faq-1",
    category: "quality",
    question: "هل جميع منتجات عسل وتمور فطرة أورجانيكس طبيعية ١٠٠٪ ومفحوصة؟",
    answer:
      "نعم، جميع منتجاتنا مستخرجة من مناحل ومزارع طبيعية معتمدة خالصة ١٠٠٪ بدون أي إضافات كيميائية، سكريات مصنعة، أو مواد حافظة. تخضع كل دفعة من عسل السدر والتمور لفحوصات معملية دقيقة لضمان أعلى مستويات النقاء والجودة.",
  },
  {
    id: "faq-2",
    category: "subscription",
    question: "كيف تعمل خدمة الاشتراك الشهري وتوفير ٢٠٪؟",
    answer:
      "عند اختيار 'اشتراك شهري' لأي من منتجاتنا، تصلك باقتك المفضلة تلقائياً حتى باب بيتك كل شهر بخصم حصري ٢٠٪ عن السعر الأصلي. يمكنك تعديل محتويات الباقة، تغيير الموعد، أو وقف/إلغاء الاشتراك في أي وقت بدون أي رسوم إضافية.",
  },
  {
    id: "faq-3",
    category: "shipping",
    question: "ما هي مدة ورسوم الشحن والتوصيل للمحافظات؟",
    answer:
      "يتم تجهيز الطلبات وشحنها سريعا خلال ٢٤ إلى ٤٨ ساعة عمل لكافة المحافظات. رسوم الشحن ثابتة واقتصادية (٢٠ جنيه فقط)، وتتاح عروض شحن مجاني دورياً ومع باقات الاشتراك.",
  },
  {
    id: "faq-4",
    category: "payment",
    question: "ما هي طرق الدفع المتاحة لدى فطرة أورجانيكس؟",
    answer:
      "نوفر خدمة الدفع عند الاستلام (COD) لراحة وعناية جميع عملائنا، حيث يمكنك معاينة الطلب والتأكد من سلامته قبل السداد، وقريباً سنتيح الدفع بالبطاقات الائتمانية والمدى.",
  },
  {
    id: "faq-5",
    category: "quality",
    question: "ما هي سياسة الضمان الذهبي والاسترجاع؟",
    answer:
      "نحن نضمن جودة ونقاء منتجاتنا ضماناً شاملاً. في حال وجود أي ملاحظة على جودة المنتج أو التغليف، يمكنك استبداله أو استرجاعه مجاناً خلال ٧ أيام من الاستلام واسترداد مبلغك بالكامل.",
  },
  {
    id: "faq-6",
    category: "quality",
    question: "كيف يتم حفظ العسل والتمور الفاخرة بشكل صحيح؟",
    answer:
      "يُحفظ العسل الطبيعي في مكان جاف وبارد بعيداً عن الأشعة المباشرة وفي درجة حرارة الغرفة (تجنب وضعه بالثلاجة لمنع تبلوره). أما التمور الفاخرة المحشوة فأنسب حفظ لها في عبوتها الأصلية المغلقة في مكان بارد أو بالثلاجة لضمان بقاء طعمها ولزوجتها الطازجة.",
  },
];

const FAQ_DATA_EN: FAQItem[] = [
  {
    id: "faq-1",
    category: "quality",
    question: "Are all Fitra Organics honey and dates 100% natural and tested?",
    answer: "Yes, all our products are sourced from certified natural apiaries and farms, 100% pure without any chemical additives, processed sugars, or preservatives. Every batch of Sidr honey and dates undergoes rigorous lab testing to ensure the highest levels of purity and quality."
  },
  {
    id: "faq-2",
    category: "subscription",
    question: "How does the monthly subscription service and 20% savings work?",
    answer: "When you select 'monthly subscription' for any of our products, your favorite bundle is automatically delivered to your door every month with an exclusive 20% discount off the original price. You can modify your bundle contents, change the delivery date, or pause/cancel your subscription at any time without any additional fees."
  },
  {
    id: "faq-3",
    category: "shipping",
    question: "What is the delivery time and shipping fees to governorates?",
    answer: "Orders are processed and shipped quickly within 24 to 48 business hours to all governorates. Shipping fees are fixed and economical (only 20 EGP), and free shipping offers are available periodically and with subscription bundles."
  },
  {
    id: "faq-4",
    category: "payment",
    question: "What payment methods are available at Fitra Organics?",
    answer: "We offer Cash on Delivery (COD) for the comfort and care of all our customers, where you can inspect the order and ensure its safety before payment. Soon, we will offer credit card and mada payments."
  },
  {
    id: "faq-5",
    category: "quality",
    question: "What is the golden guarantee and return policy?",
    answer: "We guarantee the quality and purity of our products comprehensively. If you have any notes on the product quality or packaging, you can exchange or return it for free within 7 days of receipt and get a full refund."
  },
  {
    id: "faq-6",
    category: "quality",
    question: "How should premium honey and dates be properly stored?",
    answer: "Natural honey should be stored in a cool, dry place away from direct sunlight at room temperature (avoid putting it in the refrigerator to prevent crystallization). As for premium stuffed dates, they are best stored in their original sealed container in a cool place or in the refrigerator to ensure they remain fresh and retain their delicious taste and texture."
  }
];

const CATEGORY_TABS = [
  { id: "all", label_ar: "جميع الأسئلة", label_en: "All Questions" },
  { id: "quality", label_ar: "الجودة والمنتجات", label_en: "Quality & Products" },
  { id: "subscription", label_ar: "الاشتراكات والتوفير", label_en: "Subscriptions & Savings" },
  { id: "shipping", label_ar: "الشحن والتوصيل", label_en: "Shipping & Delivery" },
  { id: "payment", label_ar: "الدفع والضمان", label_en: "Payment & Guarantee" },
];

export default function FAQ({ lang = 'ar' }: { lang?: 'ar' | 'en' }) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<string | null>("faq-1");

  const dataToUse = lang === 'en' ? FAQ_DATA_EN : FAQ_DATA;
  const filteredFaqs = dataToUse.filter((item) => {
    if (activeCategory === "all") return true;
    return item.category === activeCategory;
  });

  const toggleItem = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq-section"
      className="py-10 sm:py-16 px-4 sm:px-6 max-w-7xl mx-auto w-full scroll-mt-20"
    >
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 bg-brio-lime/30 text-brio-green-dark px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold mb-3 border border-brio-lime/50">
          <MessageCircleQuestion className="w-4 h-4 text-brio-orange" />
          <span>{lang === 'ar' ? 'إجابات وافية لجميع استفساراتكم' : 'Comprehensive answers to all your inquiries'}</span>
        </div>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brio-green-dark leading-tight">
          {getTranslatedString("الأسئلة الشائعة", lang)}
        </h2>
        <p className="text-sm sm:text-base text-gray-600 mt-2 font-medium">
          {lang === 'ar' ? 'كل ما تحتاج معرفته عن جودة عسل السدر، التمور الفاخرة، أنظمة الاشتراك والشحن' : 'Everything you need to know about the quality of Sidr honey, premium dates, subscription systems, and shipping'}
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-4 mb-6 sm:mb-8 no-scrollbar w-full">
        {CATEGORY_TABS.map((tab) => (
          <motion.button
            key={tab.id}
            onClick={() => setActiveCategory(tab.id)}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className={`relative px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
              activeCategory === tab.id
                ? "bg-brio-green-dark text-white"
                : "bg-black/5 text-brio-green-dark hover:bg-black/10"
            }`}
          >
            {lang === 'ar' ? tab.label_ar : tab.label_en}
          </motion.button>
        ))}
      </div>

      {/* Accordions List */}
      <motion.div 
        layout
        className="max-w-4xl mx-auto flex flex-col gap-3.5"
      >
        <AnimatePresence mode="popLayout">
          {filteredFaqs.map((faq) => {
            const isExpanded = expandedId === faq.id;

            return (
              <motion.div
                key={faq.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className={`rounded-2xl border transition-colors overflow-hidden ${
                  isExpanded
                    ? "bg-white border-brio-green-dark/20"
                    : "bg-white/80 hover:bg-white border-black/5"
                }`}
              >
                <button
                  onClick={() => toggleItem(faq.id)}
                  className="w-full p-4 sm:p-5 text-start flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                >
                  <span className={`font-bold text-base sm:text-lg text-brio-green-dark leading-snug ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                    {faq.question}
                  </span>
                  <motion.div
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isExpanded
                        ? "bg-brio-lime text-brio-green-dark"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    <ChevronDown className="w-5 h-5" />
                  </motion.div>
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
                      className="overflow-hidden"
                    >
                      <div className={`px-4 sm:px-5 pb-5 pt-1 text-sm sm:text-base text-gray-600 leading-relaxed border-t border-black/5 mt-1 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Customer Trust Highlights */}
      <div className="mt-10 sm:mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
        <div className="bg-white p-4 rounded-2xl border border-black/5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brio-lime/30 flex items-center justify-center text-brio-green-dark shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-brio-green-dark">{lang === 'ar' ? 'ضمان الجودة ١٠٠٪' : '100% Quality Guarantee'}</h4>
            <p className="text-xs text-gray-500">{lang === 'ar' ? 'مستخرج من مناحل معتمدة' : 'Sourced from certified apiaries'}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-black/5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brio-lime/30 flex items-center justify-center text-brio-green-dark shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-brio-green-dark">{lang === 'ar' ? 'شحن سريع وموثوق' : 'Fast & Reliable Shipping'}</h4>
            <p className="text-xs text-gray-500">{lang === 'ar' ? 'تغليف آمن لحفظ العسل والتمور' : 'Safe packaging for honey and dates'}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-black/5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brio-lime/30 flex items-center justify-center text-brio-green-dark shrink-0">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-brio-green-dark">{lang === 'ar' ? 'مرونة في الاشتراكات' : 'Flexible Subscriptions'}</h4>
            <p className="text-xs text-gray-500">{lang === 'ar' ? 'إلغاء أو تعديل بضغطة واحدة' : 'Cancel or modify with one click'}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
