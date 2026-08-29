import { useState, useEffect, useMemo } from "react";
import { ProductType, CategoryType } from "../types";
import { ShoppingBag, Filter, X } from "lucide-react";
import { getTranslatedString, translatePrice } from "../translations";
import { normalizeArabic, handleImageError } from "../utils/text";
import { motion, AnimatePresence } from "motion/react";

import { Currency, ExchangeRates } from "../utils/currency";

interface ProductsViewProps {
  products: ProductType[];
  categories: CategoryType[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  onProductClick: (product: ProductType) => void;
  onAddToCart: (product: ProductType, quantity: number, type: "subscribe" | "one-time") => void;
  lang: "ar" | "en";
  currency?: Currency;
  exchangeRates?: ExchangeRates;
}

export default function ProductsView({
  products,
  categories,
  selectedCategory,
  onSelectCategory,
  onProductClick,
  onAddToCart,
  lang,
  currency,
  exchangeRates,
}: ProductsViewProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    if (isFilterOpen) {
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
  }, [isFilterOpen]);

  const categoryFilteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (!selectedCategory || selectedCategory === "الكل" || selectedCategory === "تسوق الكل") {
        return true;
      }
      const pCatNorm = normalizeArabic(p.category || "");
      const selNorm = normalizeArabic(selectedCategory);

      return pCatNorm.includes(selNorm) || selNorm.includes(pCatNorm);
    });
  }, [products, selectedCategory]);

  const allCategories = useMemo(() => ["الكل", ...categories.map(c => c.name)], [categories]);

  return (
    <div className="w-full bg-[#fbfbf9] min-h-screen pt-4 sm:pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6 sm:mb-8 border-b border-black/10 pb-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-brio-green-dark">
            {getTranslatedString("المنتجات", lang)}
          </h1>
          
          <button 
            onClick={() => setIsFilterOpen(true)}
            className="md:hidden flex items-center gap-2 bg-white border border-black/10 px-4 py-2 rounded-full font-bold text-sm text-brio-green-dark hover:bg-gray-50 transition-colors"
          >
            <Filter className="w-4 h-4" />
            {getTranslatedString("تصفية", lang)}
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-6 md:gap-6 lg:gap-8">
          
          {/* Sidebar (Desktop & Tablet) */}
          <aside className="hidden md:block md:w-52 lg:w-60 xl:w-64 shrink-0">
            <div className="sticky top-24 bg-white rounded-2xl p-4 lg:p-5 border border-stone-200/80">
              <h3 className="font-extrabold text-base lg:text-lg mb-3 lg:mb-4 text-brio-green-dark flex items-center justify-between">
                <span>{getTranslatedString("الأقسام", lang)}</span>
                <span className="text-xs font-bold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full">
                  {allCategories.length}
                </span>
              </h3>
              <ul className="space-y-1 lg:space-y-1.5">
                {allCategories.map((cat) => {
                  const catCount = cat === "الكل" || cat === "All"
                    ? products.length
                    : products.filter(p => {
                        const pCat = normalizeArabic(p.category || "");
                        const sel = normalizeArabic(cat);
                        return pCat.includes(sel) || sel.includes(pCat);
                      }).length;
                  const isSelected = selectedCategory === cat;

                  return (
                    <li key={cat}>
                      <button
                        onClick={() => onSelectCategory(cat)}
                        className={`w-full text-start py-2 lg:py-2.5 px-3 lg:px-3.5 rounded-xl text-xs lg:text-sm font-bold transition-all flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? "bg-brio-lime text-brio-green-dark"
                            : "text-brio-green-dark/75 hover:bg-stone-100/80 hover:text-brio-green-dark"
                        }`}
                      >
                        <span className="line-clamp-1">{getTranslatedString(cat, lang)}</span>
                        <span className={`text-[11px] lg:text-xs font-bold px-1.5 lg:px-2 py-0.5 rounded-full shrink-0 ${
                          isSelected ? "bg-brio-green-dark/15 text-brio-green-dark" : "bg-stone-100 text-stone-600"
                        }`}>
                          {catCount}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          {/* Product Grid */}
          <main className="flex-1 min-w-0">
            <motion.div 
              layout
              className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5 md:gap-4 lg:gap-6"
            >
              <AnimatePresence mode="popLayout">
                {categoryFilteredProducts.length > 0 ? (
                  categoryFilteredProducts.map((product, idx) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.2) }}
                      whileHover={{ y: -4 }}
                      key={product.id}
                      onClick={() => onProductClick(product)}
                      className="group cursor-pointer flex flex-col rounded-2xl border-2 border-white bg-white/95 overflow-hidden"
                    >
                      <div className="relative w-full h-[180px] sm:h-[230px] md:h-[210px] lg:h-[250px] xl:h-[270px] bg-gray-100 overflow-hidden">
                        <img
                          src={product.image}
                          alt={product.name}
                          onError={handleImageError}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <button
                          aria-label="أضف للسلة"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToCart(product, 1, "subscribe");
                          }}
                          className="absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3 bg-brio-orange text-white px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full hover:bg-[#ff5633] transition-colors z-10 cursor-pointer flex items-center gap-1.5 border-2 border-white font-bold text-xs sm:text-sm"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                          <span>{getTranslatedString("إضافة", lang)}</span>
                        </button>
                      </div>
                      <div className="p-3 sm:p-4 flex flex-col justify-between flex-1">
                        <h3 className="text-sm sm:text-base lg:text-lg font-bold mb-1 text-brio-green-dark group-hover:text-brio-orange transition-colors line-clamp-1">
                          {getTranslatedString(product.name, lang)}
                        </h3>
                        <div className="relative inline-block w-fit self-start mt-0.5">
                          <span className="absolute bottom-1 right-0 left-0 h-2.5 bg-brio-lime rounded-full -z-0 opacity-90"></span>
                          <span className="relative z-10 text-sm sm:text-base font-extrabold text-brio-green-dark px-0.5">
                            {translatePrice(product.price, lang, currency, exchangeRates)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="col-span-full py-16 text-center text-gray-500 font-bold bg-white rounded-2xl border-2 border-white"
                  >
                    {getTranslatedString("لا توجد منتجات في هذا القسم حالياً.", lang)}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </main>
        </div>
      </div>

      {/* Filter Modal (styled like Search Modal) */}
      <AnimatePresence>
        {isFilterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsFilterOpen(false)}
            className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm flex justify-center items-center p-4 overflow-hidden"
          >
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl w-full max-w-lg border border-black/10 overflow-hidden max-h-[85vh] flex flex-col"
            >
              <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-brio-green-dark text-white shrink-0">
                <div className="flex items-center gap-2.5">
                  <Filter className="w-5 h-5 text-brio-lime" />
                  <h3 className="font-bold text-lg text-white">
                    {getTranslatedString("تصفية بالأقسام", lang)}
                  </h3>
                </div>
                <button 
                  onClick={() => setIsFilterOpen(false)}
                  className="p-1 hover:text-brio-lime transition-colors cursor-pointer rounded-full"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-4 flex-1 overflow-y-auto overscroll-contain">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {allCategories.map((cat) => {
                    const catCount = cat === "الكل" || cat === "All"
                      ? products.length
                      : products.filter(p => {
                          const pCat = normalizeArabic(p.category || "");
                          const sel = normalizeArabic(cat);
                          return pCat.includes(sel) || sel.includes(pCat);
                        }).length;
                    const isSelected = selectedCategory === cat;

                    return (
                      <button
                        key={cat}
                        onClick={() => {
                          onSelectCategory(cat);
                          setIsFilterOpen(false);
                        }}
                        className={`w-full text-start py-3 px-4 rounded-xl font-bold transition-all flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? "bg-brio-lime text-brio-green-dark"
                            : "bg-stone-50 text-stone-700 hover:bg-stone-100 hover:text-brio-green-dark"
                        }`}
                      >
                        <span>{getTranslatedString(cat, lang)}</span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          isSelected ? "bg-brio-green-dark/15 text-brio-green-dark" : "bg-white text-stone-600 border border-stone-200"
                        }`}>
                          {catCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
