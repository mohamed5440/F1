import { useState, useEffect, useMemo } from "react";
import { Menu, Search, ShoppingBag, X, ChevronRight, ChevronLeft, Facebook, Instagram } from "lucide-react";
import WhatsAppIcon from "./components/WhatsAppIcon";
import { motion, AnimatePresence } from "motion/react";
import ProductPage from "./components/ProductPage";
import ProductsView from "./components/ProductsView";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Cart from "./components/Cart";
import FAQ from "./components/FAQ";
import { ProductType, CartItem, CategoryType, OrderType } from "./types";
import CountrySelector, { CountryCode, COUNTRIES } from "./components/CountrySelector";
import { normalizeArabic, parsePrice, handleImageError } from "./utils/text";
import {
  INITIAL_PRODUCTS,
  CATEGORIES as INITIAL_CATEGORIES,
  INITIAL_ORDERS,
  FOOTER_HELP_LINKS,
} from "./data/initialData";
import { getTranslatedString, translatePrice } from "./translations";
import { DEFAULT_RATES, fetchExchangeRates, ExchangeRates, Currency } from "./utils/currency";

import heroImage from "./assets/images/hero_honey_dates_1785393056095.jpg";
import bundleImage from "./assets/images/subscribe_bundle_honey_1785393068850.jpg";

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentView, setCurrentView] = useState<"home" | "products" | "product" | "login" | "dashboard">("home");
  const [selectedProduct, setSelectedProduct] = useState<ProductType | null>(null);
  const [productsList, setProductsList] = useState<ProductType[]>(INITIAL_PRODUCTS);
  const [categoriesList, setCategoriesList] = useState<CategoryType[]>(INITIAL_CATEGORIES);
  const [ordersList, setOrdersList] = useState<OrderType[]>(INITIAL_ORDERS);
  const [selectedCategory, setSelectedCategory] = useState<string>("الكل");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [country, setCountry] = useState<CountryCode | null>(() => {
    return localStorage.getItem("selectedCountry") as CountryCode | null;
  });
  const [isCountrySelectorOpen, setIsCountrySelectorOpen] = useState(() => {
    return !localStorage.getItem("selectedCountry");
  });
  
  const [currency, setCurrency] = useState<Currency>(() => {
    return (localStorage.getItem("currency") as Currency) || "EGP";
  });
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>(DEFAULT_RATES);
  const [showWhatsApp, setShowWhatsApp] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setShowWhatsApp(true);
      } else {
        setShowWhatsApp(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToProducts = () => {
    const element = document.getElementById("products-section");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleCountrySelect = (code: CountryCode) => {
    setCountry(code);
    localStorage.setItem("selectedCountry", code);
    
    const countryObj = COUNTRIES.find(c => c.code === code);
    const newCurrency = countryObj ? countryObj.currency : "USD";
    setCurrency(newCurrency);
    localStorage.setItem("currency", newCurrency);
  };

  useEffect(() => {
    let mounted = true;
    fetchExchangeRates().then((rates) => {
      if (mounted) setExchangeRates(rates);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsSearchOpen(false);
        setIsMenuOpen(false);
        setIsCartOpen(false);
        if (currentView === "login") {
          setCurrentView("home");
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentView]);

  const handleAddToCart = (
    product: ProductType,
    quantity = 1,
    purchaseType: "subscribe" | "one-time" = "subscribe"
  ) => {
    const typeLabel = purchaseType === "subscribe" ? "اشتراك شهري" : "شراء لمرة واحدة";
    const rawPrice = parsePrice(product.price);
    const itemPrice = purchaseType === "subscribe" ? rawPrice * 0.8 : rawPrice;

    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.productId === product.id && item.type === typeLabel
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }

      const newItem: CartItem = {
        id: Date.now(),
        productId: product.id,
        name: product.name,
        type: typeLabel,
        price: itemPrice,
        quantity: quantity,
        image: product.image,
      };
      return [...prev, newItem];
    });
  };

  const handleUpdateCartQuantity = (id: number, delta: number) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
      )
    );
  };

  const handleRemoveCartItem = (id: number) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const cartTotalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const isOverlayActive = isMenuOpen || isCartOpen || isSearchOpen || currentView === "login" || isCountrySelectorOpen;
    if (isOverlayActive) {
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
  }, [isMenuOpen, isCartOpen, isSearchOpen, currentView, isCountrySelectorOpen]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentView, selectedProduct]);

  const handleSelectCategory = (catName: string) => {
    setSelectedCategory(catName);
    setIsMenuOpen(false);
    if (currentView !== "products") {
      setCurrentView("products");
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const queryNorm = useMemo(() => normalizeArabic(searchQuery), [searchQuery]);

  const filteredProducts = useMemo(() => {
    return productsList.filter((p) => {
      if (
        !queryNorm ||
        ["الكل", "جميع العناصر", "كل العناصر", "جميع المنتجات", "كل المنتجات", "عرض الكل", "تسوق الكل", "كل", "all", "all items", "all products"].includes(queryNorm)
      ) {
        return true;
      }
      const pNameLocalized = getTranslatedString(p.name, lang);
      const pCatLocalized = getTranslatedString(p.category || "", lang);
      const pDescLocalized = getTranslatedString(p.description || "", lang);

      return (
        normalizeArabic(pNameLocalized).includes(queryNorm) ||
        normalizeArabic(pCatLocalized).includes(queryNorm) ||
        normalizeArabic(pDescLocalized).includes(queryNorm)
      );
    });
  }, [productsList, queryNorm, lang]);

  const categoryFilteredProducts = useMemo(() => {
    return productsList.filter((p) => {
      if (!selectedCategory || selectedCategory === "الكل" || selectedCategory === "تسوق الكل") {
        return true;
      }
      const pCatNorm = normalizeArabic(p.category || "");
      const selNorm = normalizeArabic(selectedCategory);

      if (pCatNorm.includes(selNorm) || selNorm.includes(pCatNorm)) return true;
      return false;
    });
  }, [productsList, selectedCategory]);

  if (currentView === "dashboard") {
    return (
      <Dashboard
        products={productsList}
        setProducts={setProductsList}
        categories={categoriesList}
        setCategories={setCategoriesList}
        orders={ordersList}
        setOrders={setOrdersList}
        onLogout={() => setCurrentView("home")}
      />
    );
  }

  return (
    <div className="min-h-screen bg-brio-bg-light font-sans text-brio-green-dark" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Top Banner */}
      <div className="bg-brio-lime text-brio-green-dark text-center py-2 px-4 text-xs sm:text-sm font-semibold flex justify-center items-center cursor-pointer hover:bg-[#cde948] transition-colors">
        <span className="text-center">
          {getTranslatedString("شحن سريع لجميع المحافظات | منتجات أورجانيك طبيعية ١٠٠٪", lang)}
        </span>
      </div>

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-brio-green-dark text-white border-b border-white/10">
        <nav className="py-2.5 sm:py-4 px-2 sm:px-6 flex justify-between items-center max-w-7xl mx-auto gap-1 sm:gap-2" dir="rtl">
          {/* Left section: Menu & Language Switcher */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              aria-label="Menu"
              className="p-1 sm:p-1.5 rounded-lg hover:bg-white/10 hover:text-brio-lime transition-colors cursor-pointer"
              onClick={() => setIsMenuOpen(true)}
            >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
            <button
              aria-label="Toggle Language"
              onClick={() => setLang((prev) => (prev === "ar" ? "en" : "ar"))}
              className="flex items-center gap-1 text-[10px] sm:text-xs font-bold px-1.5 py-1 sm:px-2.5 sm:py-1.5 rounded-lg border border-white/20 hover:border-brio-lime transition-all cursor-pointer bg-white/10 shrink-0"
            >
              <span className={lang === "ar" ? "text-brio-lime font-extrabold" : "text-white/70"}>
                عربي
              </span>
              <span className="text-white/30 font-normal">|</span>
              <span className={lang === "en" ? "text-brio-lime font-extrabold" : "text-white/70"}>
                English
              </span>
            </button>
          </div>

          {/* Center Logo */}
          <div
            onClick={() => setCurrentView("home")}
            className="text-[13px] min-[360px]:text-sm sm:text-lg md:text-xl font-bold uppercase select-none cursor-pointer hover:text-brio-lime transition-colors text-center whitespace-nowrap shrink-0 px-1 leading-tight tracking-tight"
          >
            {getTranslatedString("فطرة أورجانيكس", lang)}
          </div>

          {/* Right section: Search & Cart */}
          <div className="flex items-center justify-end gap-1 sm:gap-2 shrink-0">
            <button
              aria-label="Search"
              className="p-1 sm:p-1.5 rounded-lg hover:bg-white/10 hover:text-brio-lime transition-colors cursor-pointer"
              onClick={() => setIsSearchOpen(true)}
            >
              <Search className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
            <button
              aria-label="Cart"
              className="p-1 sm:p-1.5 rounded-lg hover:bg-white/10 transition-colors relative cursor-pointer"
              onClick={() => setIsCartOpen(true)}
            >
              <ShoppingBag className="w-7 h-7 sm:w-9 sm:h-9 text-brio-orange" />
              {cartTotalCount > 0 && (
                <span className="absolute top-0 right-0 bg-brio-orange text-white text-[10px] sm:text-xs font-bold w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full flex items-center justify-center translate-x-1 -translate-y-1 border border-brio-green-dark">
                  {cartTotalCount}
                </span>
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Search Modal */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              setIsSearchOpen(false);
              setSearchQuery("");
            }}
            className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm flex justify-center items-center p-4 overflow-hidden"
          >
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl w-full max-w-2xl border border-black/10 overflow-hidden max-h-[85vh] flex flex-col"
            >
              <div className="p-4 border-b border-gray-100 flex items-center gap-3 bg-brio-green-dark text-white shrink-0">
                <Search className="w-5 h-5 text-brio-lime" />
                <input
                  type="text"
                  placeholder={getTranslatedString("ابحث عن منتج...", lang)}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="w-full bg-transparent border-none outline-none text-white placeholder-white/60 text-base sm:text-lg"
                />
                <button
                  onClick={() => {
                    setIsSearchOpen(false);
                    setSearchQuery("");
                  }}
                  className="p-1 hover:text-brio-lime transition-colors cursor-pointer"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-4 flex-1 overflow-y-auto overscroll-contain">
                {filteredProducts.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filteredProducts.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          setSelectedProduct(p);
                          setCurrentView("product");
                          setIsSearchOpen(false);
                          setSearchQuery("");
                        }}
                        className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-100 cursor-pointer transition-colors border-2 border-white bg-white"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          onError={handleImageError}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <h4 className="font-bold text-brio-green-dark text-sm sm:text-base">
                            {getTranslatedString(p.name, lang)}
                          </h4>
                          <div className="relative inline-block w-fit self-start mt-0.5">
                            <span className="absolute bottom-0.5 right-0 left-0 h-2 bg-brio-lime rounded-full -z-0 opacity-90"></span>
                            <span className="relative z-10 text-xs sm:text-sm font-extrabold text-brio-green-dark px-0.5">
                              {translatePrice(p.price, lang, currency, exchangeRates)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    {getTranslatedString("لا توجد نتائج بحث مطابقة لـ", lang)} "{searchQuery}"
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[55] overflow-hidden"
              onClick={() => setIsMenuOpen(false)}
            />
            <motion.div
              initial={{ x: lang === 'ar' ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: lang === 'ar' ? "100%" : "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className={`fixed inset-y-0 ${lang === 'en' ? 'left-0' : 'right-0'} w-full sm:w-80 bg-brio-green-dark text-white z-[60] flex flex-col`}
            >
              <div className="py-3 sm:py-4 px-4 sm:px-6 flex justify-between items-center border-b border-white/10">
                <div
                  onClick={() => {
                    setCurrentView("home");
                    setIsMenuOpen(false);
                  }}
                  className="text-lg sm:text-xl font-bold uppercase select-none cursor-pointer whitespace-nowrap hover:text-brio-lime transition-colors"
                >
                  {getTranslatedString("فطرة أورجانيكس", lang)}
                </div>
                <button
                  aria-label="Close Menu"
                  className="p-1 -me-1 hover:text-brio-lime transition-colors cursor-pointer"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-6">
                <nav className="flex flex-col gap-4 text-xl font-bold">
                  {["تسوق الكل", ...categoriesList.map((c) => c.name)].map((link) => (
                    <a
                      key={link}
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        handleSelectCategory(link);
                      }}
                      className="hover:text-brio-lime transition-colors"
                    >
                      {getTranslatedString(link, lang)}
                    </a>
                  ))}
                </nav>

                <hr className="border-white/10 border-t my-2" />

                <div className="flex flex-col gap-3 pt-1">
                  <span className="text-xs text-white/60 font-medium">
                    {lang === 'ar' ? 'الدولة والعملة' : 'Country & Currency'}
                  </span>
                  <button
                    aria-label="Toggle Country"
                    onClick={() => {
                      setIsMenuOpen(false);
                      setIsCountrySelectorOpen(true);
                    }}
                    className="flex items-center justify-between gap-2 text-sm font-bold px-4 py-3 rounded-lg border border-white/20 hover:border-brio-lime transition-all cursor-pointer bg-white/10 w-full"
                  >
                    <div className="flex items-center gap-2 text-white">
                      <span className="text-xl">
                        {country ? COUNTRIES.find(c => c.code === country)?.flag : '🌍'}
                      </span>
                      <span>
                        {country 
                          ? (lang === 'ar' ? COUNTRIES.find(c => c.code === country)?.nameAr : COUNTRIES.find(c => c.code === country)?.nameEn)
                          : (lang === 'ar' ? 'اختر الدولة' : 'Select Country')}
                      </span>
                    </div>
                    <span className="text-xs font-normal text-brio-lime bg-brio-lime/10 px-2 py-1 rounded">
                      {(() => {
                        const countryObj = COUNTRIES.find(c => c.code === country);
                        if (countryObj) {
                          return lang === 'ar' ? countryObj.currencyNameAr : countryObj.currencyNameEn;
                        }
                        return currency;
                      })()}
                    </span>
                  </button>
                </div>

                <hr className="border-white/10 border-t my-2" />

                <div className="flex flex-col gap-3 pt-1">
                  <span className="text-xs text-white/60 font-medium">
                    {lang === 'ar' ? 'تابعنا على مواقع التواصل' : 'Follow Us'}
                  </span>
                  <div className="flex items-center gap-3">
                    <a
                      href="https://facebook.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                      className="w-10 h-10 rounded-full bg-white/10 hover:bg-brio-orange text-white hover:scale-105 transition-all flex items-center justify-center cursor-pointer border border-white/15"
                    >
                      <Facebook className="w-5 h-5" />
                    </a>
                    <a
                      href="https://instagram.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      className="w-10 h-10 rounded-full bg-white/10 hover:bg-brio-orange text-white hover:scale-105 transition-all flex items-center justify-center cursor-pointer border border-white/15"
                    >
                      <Instagram className="w-5 h-5" />
                    </a>
                    <a
                      href="https://wa.me/201000000000"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="WhatsApp"
                      className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#25D366] text-white hover:scale-105 transition-all flex items-center justify-center cursor-pointer border border-white/15"
                    >
                      <WhatsAppIcon className="w-5 h-5" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {currentView === "product" ? (
        <ProductPage
          key={selectedProduct?.id || "default"}
          product={selectedProduct || productsList[0]}
          onAddToCart={(prod, qty, type) => handleAddToCart(prod, qty, type)}
          lang={lang}
          currency={currency}
          exchangeRates={exchangeRates}
        />
      ) : currentView === "products" ? (
        <ProductsView
          products={productsList}
          categories={categoriesList}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
          onProductClick={(p) => {
            setSelectedProduct(p);
            setCurrentView("product");
          }}
          onAddToCart={(prod, qty, type) => handleAddToCart(prod, qty, type)}
          lang={lang}
          currency={currency}
          exchangeRates={exchangeRates}
        />
      ) : (
        <>
          {/* Hero Section */}
          <section className="relative w-full min-h-[60vh] flex items-end">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${heroImage})` }}
            />
            <div className="absolute bottom-0 left-0 right-0 h-2/3 bg-gradient-to-t from-brio-green-dark via-brio-green-dark/80 to-transparent pointer-events-none" />

            <div className="relative z-10 w-full px-4 sm:px-6 pb-6 sm:pb-10 md:pb-12 flex flex-col items-center text-center">
              <p className="text-white font-semibold tracking-wider text-xs sm:text-sm mb-3 sm:mb-4 uppercase">
                {getTranslatedString("أجود أنواع العسل والتمور الطبيعية", lang)}
              </p>
              <h1 className="text-white text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-6 sm:mb-8 leading-tight">
                {getTranslatedString("مذاق الطبيعة النقي", lang)} <br />
                {getTranslatedString("في كل قطرة وحبة.", lang)}
              </h1>
              <div className="grid grid-cols-[max-content_1fr] items-stretch justify-center gap-2 sm:gap-3 w-full max-w-[360px] sm:max-w-xl mx-auto px-2 sm:px-0">
                <button
                  onClick={scrollToProducts}
                  className="bg-brio-orange text-white px-8 sm:px-12 py-3 sm:py-3.5 rounded-full font-bold text-[11px] sm:text-base hover:bg-[#ff5633] transition-colors active:scale-95 flex items-center justify-center text-center cursor-pointer whitespace-nowrap min-w-[120px] sm:min-w-[160px]"
                >
                  {getTranslatedString("تسوق الآن", lang)}
                </button>
                <button
                  onClick={() => handleSelectCategory("الكل")}
                  className="border border-white text-white px-4 sm:px-8 py-3 sm:py-3.5 rounded-full font-bold text-[11px] sm:text-base hover:bg-white hover:text-brio-green-dark transition-colors active:scale-95 flex items-center justify-center text-center backdrop-blur-sm sm:backdrop-blur-none bg-black/10 sm:bg-transparent cursor-pointer"
                >
                  {getTranslatedString("اكتشف أفضل العروض", lang)}
                </button>
              </div>
            </div>
          </section>

          {/* Categories Section - Clean 2-Column Grid */}
          <section className="py-8 sm:py-12 px-4 sm:px-6 max-w-7xl mx-auto w-full">
            {/* Section Header */}
            <div className="flex justify-between items-center mb-6 sm:mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-brio-green-dark">
                  {getTranslatedString("تسوق حسب الأقسام", lang)}
                </h2>
                <p className="text-stone-500 text-xs sm:text-sm mt-1">
                  {lang === 'ar' ? 'اختر القسم وتصفح المنتجات الطبيعية' : 'Select a category to browse natural products'}
                </p>
              </div>
            </div>

            {/* Category Cards - 2 Columns Grid */}
            <div className="grid grid-cols-2 gap-3.5 sm:gap-6">
              {categoriesList.map((cat) => {
                const isSelected = selectedCategory === cat.name;

                return (
                  <div
                    key={cat.id}
                    onClick={() => handleSelectCategory(cat.name)}
                    className={`group cursor-pointer rounded-2xl overflow-hidden bg-white border transition-all duration-300 hover:-translate-y-1.5 ${
                      isSelected
                        ? "border-brio-green-dark ring-2 ring-brio-green-dark/20"
                        : "border-stone-200 hover:border-brio-lime"
                    }`}
                  >
                    {/* Image Container */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
                      <img
                        src={cat.image}
                        alt={cat.alt || cat.name}
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    {/* Simple Bottom Info */}
                    <div className="p-3.5 sm:p-4 flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-stone-900 text-sm sm:text-base group-hover:text-brio-green-dark transition-colors">
                          {getTranslatedString(cat.name, lang)}
                        </h3>
                        <p className="text-stone-400 text-xs mt-0.5">
                          {lang === 'ar' ? 'تصفح المنتجات' : 'Browse products'}
                        </p>
                      </div>

                      <div className="w-8 h-8 rounded-full bg-stone-100 text-stone-600 group-hover:bg-brio-lime group-hover:text-brio-green-dark flex items-center justify-center transition-colors">
                        {lang === 'ar' ? (
                          <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
                        ) : (
                          <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Offers Section */}
          <section id="products-section" className="pb-8 sm:pb-12 md:pb-16 px-4 sm:px-6 max-w-7xl mx-auto w-full scroll-mt-20">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 sm:mb-8 gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brio-green-dark">
                  {getTranslatedString("قسم العروض", lang)}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:gap-4 lg:gap-6">
              {categoryFilteredProducts.length > 0 ? (
                categoryFilteredProducts.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => {
                      setSelectedProduct(product);
                      setCurrentView("product");
                    }}
                    className="group cursor-pointer flex flex-col rounded-2xl border-2 border-white bg-white/95 transition-all duration-300 overflow-hidden"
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
                          handleAddToCart(product, 1, "subscribe");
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
                  </div>
                ))
              ) : (
                <div className="col-span-full py-12 text-center text-gray-500 font-bold">
                  {getTranslatedString("لا توجد منتجات في هذا القسم حالياً.", lang)}
                </div>
              )}
            </div>
          </section>

          {/* FAQ Section */}
          <FAQ lang={lang} />

          {/* Subscribe Section */}
          <section className="bg-brio-lime grid grid-cols-2 min-h-[260px] sm:min-h-[380px] lg:min-h-[480px] w-full overflow-hidden">
            <div className="p-4 sm:p-8 md:p-10 flex flex-col justify-center text-center lg:text-start items-center lg:items-start">
              <h2 className="text-lg sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-2 sm:mb-6 leading-tight text-brio-green-dark">
                {getTranslatedString("اشترك ووفر", lang)} <br className="hidden sm:block" />
                {getTranslatedString("حتى ٢٠٪", lang)}
              </h2>
              <p className="text-xs sm:text-base md:text-xl mb-4 sm:mb-8 leading-relaxed max-w-xl opacity-90 text-brio-green-dark">
                {getTranslatedString("باقتك الشهرية من العسل والتمور الفاخرة، تصلك حتى باب بيتك. أوقف، تخطى، أو ألغِ في أي وقت.", lang)}
              </p>
              <div className="w-full sm:w-auto">
                <button
                  onClick={() => handleSelectCategory("الكل")}
                  className="bg-brio-green-dark text-white px-4 sm:px-8 py-2.5 sm:py-3.5 rounded-full font-bold text-xs sm:text-base hover:bg-brio-green-light transition-colors w-full sm:w-auto active:scale-95 cursor-pointer"
                >
                  {getTranslatedString("اصنع باقتك", lang)}
                </button>
              </div>
            </div>
            <div className="relative w-full h-full min-h-[200px] sm:min-h-[300px]">
              <img
                src={bundleImage}
                alt="باقة الاشتراك"
                onError={handleImageError}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            </div>
          </section>
        </>
      )}

      {/* Footer */}
      <footer className="bg-brio-green-dark text-white pt-10 sm:pt-12 pb-6 px-6 md:px-12 w-full">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between gap-8 lg:gap-8">
            <div className="lg:w-1/3 flex flex-col items-center lg:items-start text-center lg:text-start">
              <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 uppercase select-none cursor-pointer hover:text-brio-lime transition-colors" onClick={() => setCurrentView("home")}>
                {getTranslatedString("فطرة أورجانيكس", lang)}
              </h3>
            <p className="text-sm sm:text-base leading-relaxed opacity-90 max-w-xs sm:max-w-sm">
              {getTranslatedString("عسل طبيعي نقي وتمور فاخرة من أجود المناحل والمزارع المعتمدة.", lang)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:gap-10 w-full lg:w-2/3 text-start">
            <div>
              <h4 className="font-bold text-base sm:text-lg mb-3 sm:mb-4">
                {getTranslatedString("التشكيلات", lang)}
              </h4>
              <ul className="space-y-2 sm:space-y-3 opacity-90 text-sm sm:text-base">
                <li>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      handleSelectCategory("الكل");
                    }}
                    className="hover:text-brio-lime hover:-translate-x-1 transition-all inline-block"
                  >
                    {getTranslatedString("تسوق الكل", lang)}
                  </a>
                </li>
                {categoriesList.map((cat) => (
                  <li key={cat.id || cat.name}>
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        handleSelectCategory(cat.name);
                      }}
                      className="hover:text-brio-lime hover:-translate-x-1 transition-all inline-block"
                    >
                      {getTranslatedString(cat.name, lang)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-base sm:text-lg mb-3 sm:mb-4">
                {getTranslatedString("المساعدة", lang)}
              </h4>
              <ul className="space-y-2 sm:space-y-3 opacity-90 text-sm sm:text-base">
                {FOOTER_HELP_LINKS.map((link) => (
                  <li key={link}>
                    <a
                      href={
                        link === "فيسبوك"
                          ? "https://facebook.com"
                          : link === "انستغرام"
                          ? "https://instagram.com"
                          : link === "واتساب"
                          ? "https://wa.me/201000000000"
                          : link === "الدليل اليومي"
                          ? "#products-section"
                          : "#faq-section"
                      }
                      target={["فيسبوك", "انستغرام", "واتساب"].includes(link) ? "_blank" : "_self"}
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (["فيسبوك", "انستغرام", "واتساب"].includes(link)) {
                          return; // allow standard external link navigation
                        }
                        e.preventDefault();
                        const targetId = link === "الدليل اليومي" ? "products-section" : "faq-section";
                        if (currentView !== "home") {
                          setCurrentView("home");
                        }
                        setTimeout(() => {
                          const el = document.getElementById(targetId);
                          if (el) {
                            const y = el.getBoundingClientRect().top + window.scrollY - 100;
                            window.scrollTo({ top: y, behavior: "smooth" });
                          }
                        }, 100);
                      }}
                      className="hover:text-brio-lime hover:-translate-x-1 transition-all inline-block"
                    >
                      {getTranslatedString(link, lang)}
                    </a>
                  </li>
                ))}
                <li>
                  <button
                    id="footer-login-btn"
                    onClick={() => setCurrentView("login")}
                    className="hover:text-brio-lime hover:-translate-x-1 transition-all inline-block cursor-pointer"
                  >
                    {getTranslatedString("تسجيل الدخول", lang)}
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>

      <Cart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onAddOrder={(newOrder) => setOrdersList((prev) => [newOrder, ...prev])}
        lang={lang}
        currency={currency}
        exchangeRates={exchangeRates}
      />

      {currentView === "login" && (
        <Login
          onBack={() => setCurrentView("home")}
          onLogin={() => setCurrentView("dashboard")}
        />
      )}

      {/* Floating WhatsApp Button */}
      <AnimatePresence>
        {showWhatsApp && (
          <motion.a
            href="https://wa.me/201000000000"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ 
              scale: 1, 
              opacity: 1, 
            }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ 
              duration: 0.25,
              ease: "easeOut"
            }}
            className="fixed bottom-6 right-6 sm:bottom-10 sm:right-10 z-40 w-14 h-14 sm:w-18 sm:h-18 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 group"
          >
            {/* Elegant pulse wave ring effect */}
            <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-35 animate-ping -z-10 pointer-events-none" />
            <span className="absolute -inset-1 rounded-full bg-[#25D366]/25 animate-pulse -z-10 pointer-events-none" />
            
            <WhatsAppIcon className="w-8 h-8 sm:w-10 sm:h-10 fill-current transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6" />
          </motion.a>
        )}
      </AnimatePresence>
      <CountrySelector 
        isOpen={isCountrySelectorOpen}
        onClose={() => setIsCountrySelectorOpen(false)}
        selectedCountry={country}
        onSelectCountry={handleCountrySelect}
        lang={lang}
        isDismissible={!!country} // Only dismissible if a country is already selected
      />
    </div>
  );
}
