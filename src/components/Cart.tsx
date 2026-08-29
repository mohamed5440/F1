import { useState, useMemo, useEffect, type FormEvent } from "react";
import {
  X,
  Minus,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  CheckCircle,
  CreditCard,
  Truck,
  User,
  Phone,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CartItem, OrderType } from "../types";
import { getTranslatedString, translatePrice } from "../translations";
import { handleImageError } from "../utils/text";

import { Currency, ExchangeRates } from "../utils/currency";

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: number, delta: number) => void;
  onRemoveItem: (id: number) => void;
  onClearCart: () => void;
  onAddOrder?: (newOrder: OrderType) => void;
  lang: "ar" | "en";
  currency?: Currency;
  exchangeRates?: ExchangeRates;
}

export default function Cart({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onAddOrder,
  lang,
  currency,
  exchangeRates,
}: CartProps) {
  const [step, setStep] = useState<"cart" | "checkout" | "success">("cart");
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    city: "القاهرة",
    paymentMethod: "cod" as "cod" | "card",
  });

  const handleStartCheckout = () => {
    setStep("checkout");
  };

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.price * item.quantity, 0), [items]);
  const shipping = useMemo(() => (items.length > 0 ? 20 : 0), [items.length]);
  const total = useMemo(() => subtotal + shipping, [subtotal, shipping]);

  const handleConfirmOrder = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = formData.name.trim();
    const cleanPhone = formData.phone.trim();
    const cleanAddress = formData.address.trim();

    if (!cleanName || !cleanPhone || !cleanAddress) {
      return;
    }

    setIsProcessing(true);
    const generatedId = "FO-" + Math.floor(100000 + Math.random() * 900000);
    setOrderId(generatedId);

    const newOrder: OrderType = {
      id: generatedId,
      customerName: cleanName,
      phone: cleanPhone,
      city: formData.city || "القاهرة",
      address: cleanAddress,
      items: items.map((it) => ({
        productId: it.productId,
        name: it.name,
        type: it.type,
        price: it.price,
        quantity: it.quantity,
        image: it.image,
      })),
      totalAmount: total,
      status: "جديد",
      createdAt: new Date().toISOString(),
      paymentMethod: formData.paymentMethod === "cod" ? "الدفع عند الاستلام" : "بطاقة ائتمانية",
    };

    setTimeout(() => {
      setIsProcessing(false);
      if (onAddOrder) {
        onAddOrder(newOrder);
      }
      setStep("success");
      onClearCart();
    }, 900);
  };

  const handleClose = () => {
    if (step === "success") {
      setStep("cart");
      setFormData({
        name: "",
        phone: "",
        address: "",
        city: "القاهرة",
        paymentMethod: "cod",
      });
    }
    onClose();
  };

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

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[70] flex justify-end overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={handleClose}
          />

          <motion.div
            initial={{ x: lang === 'ar' ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: lang === 'ar' ? "-100%" : "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className={`relative w-full sm:w-[400px] md:w-[480px] bg-white h-full flex flex-col border-s border-black/10 text-brio-green-dark`}
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
          >
            {/* Header */}
            <div className="flex justify-between items-center p-4 sm:p-6 border-b border-black/5 bg-white shrink-0">
              <div className="flex items-center gap-2">
                {step === "checkout" && (
                  <button
                    id="cart-back-btn"
                    onClick={() => setStep("cart")}
                    className="p-1 hover:bg-black/5 rounded-full transition-colors cursor-pointer text-brio-green-dark me-1"
                    title={lang === 'ar' ? "الرجوع للسلة" : "Back to Cart"}
                  >
                    {lang === 'ar' ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
                  </button>
                )}
                <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
                  <ShoppingBag className="w-6 h-6 text-brio-green-dark" />
                  {step === "cart" && getTranslatedString("سلة المشتريات", lang)}
                  {step === "checkout" && getTranslatedString("إتمام الطلب", lang)}
                  {step === "success" && getTranslatedString("تأكيد الطلب", lang)}
                </h2>
              </div>
              <button
                id="cart-close-btn"
                onClick={handleClose}
                className="p-2 hover:bg-black/5 rounded-full transition-colors cursor-pointer"
                aria-label={lang === 'ar' ? "إغلاق السلة" : "Close cart"}
              >
                <X className="w-6 h-6 text-brio-green-dark" />
              </button>
            </div>

            {/* Step 1: Cart View */}
            {step === "cart" && (
              <>
                <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 flex flex-col gap-6">
                  {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center opacity-60">
                      <ShoppingBag className="w-16 h-16 mb-4 opacity-50" />
                      <p className="text-lg font-bold">{lang === 'ar' ? "سلتك فارغة" : "Your cart is empty"}</p>
                      <p className="text-sm mt-2 opacity-80">
                        {lang === 'ar' ? "استكشف منتجاتنا وأضف ما يعجبك!" : "Explore our products and add what you like!"}
                      </p>
                    </div>
                  ) : (
                    <AnimatePresence mode="popLayout">
                      {items.map((item) => (
                        <motion.div 
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                          transition={{ duration: 0.2 }}
                          key={item.id} 
                          className="flex gap-4"
                        >
                          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-gray-100 shrink-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              onError={handleImageError}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 flex flex-col justify-between">
                            <div className="flex justify-between gap-2">
                              <div>
                                <h3 className="font-bold text-sm sm:text-base">
                                  {getTranslatedString(item.name, lang)}
                                </h3>
                                <p className="text-xs sm:text-sm opacity-70 mt-1 font-semibold">
                                  {lang === 'ar' ? item.type : (item.type === 'اشتراك شهري' ? 'Monthly Subscription' : 'One-time Purchase')}
                                </p>
                              </div>
                              <motion.button
                                whileHover={{ scale: 1.15 }}
                                whileTap={{ scale: 0.85 }}
                                onClick={() => onRemoveItem(item.id)}
                                className="text-black/40 hover:text-brio-orange transition-colors p-1 h-fit cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </motion.button>
                            </div>
                            <div className="flex justify-between items-center mt-2">
                              <div className="flex items-center gap-3 border border-black/10 rounded-full px-2 py-1">
                                <motion.button
                                  whileTap={{ scale: 0.8 }}
                                  onClick={() => onUpdateQuantity(item.id, -1)}
                                  className="opacity-70 hover:opacity-100 hover:text-brio-orange transition-colors p-1 cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </motion.button>
                                <span className="font-bold text-sm w-4 text-center">
                                  {item.quantity}
                                </span>
                                <motion.button
                                  whileTap={{ scale: 0.8 }}
                                  onClick={() => onUpdateQuantity(item.id, 1)}
                                  className="opacity-70 hover:opacity-100 hover:text-brio-orange transition-colors p-1 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </motion.button>
                              </div>
                              <span className="font-bold text-sm sm:text-base">
                                {translatePrice((item.price * item.quantity).toFixed(2) + " جنيه", lang, currency, exchangeRates)}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  )}
                </div>

                {items.length > 0 && (
                  <div className="p-4 sm:p-6 bg-white border-t border-black/5 flex flex-col gap-4">
                    <div className="flex flex-col gap-2 text-sm sm:text-base">
                      <div className="flex justify-between font-semibold opacity-80">
                        <span>{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span>
                        <span>{translatePrice(subtotal.toFixed(2) + " جنيه", lang, currency, exchangeRates)}</span>
                      </div>
                      <div className="flex justify-between font-semibold opacity-80">
                        <span>{lang === 'ar' ? 'الشحن' : 'Shipping'}</span>
                        <span>{translatePrice(shipping.toFixed(2) + " جنيه", lang, currency, exchangeRates)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg sm:text-xl pt-3 border-t border-black/5 mt-1">
                        <span>{lang === 'ar' ? 'الإجمالي' : 'Total'}</span>
                        <span>{translatePrice(total.toFixed(2) + " جنيه", lang, currency, exchangeRates)}</span>
                      </div>
                    </div>

                    <button
                      onClick={handleStartCheckout}
                      className="w-full bg-brio-orange text-white rounded-full font-bold py-3.5 sm:py-4 text-base flex items-center justify-center gap-2 hover:bg-[#ff5633] transition-colors active:scale-95 cursor-pointer"
                    >
                      <span>{getTranslatedString("إتمام الطلب", lang)}</span>
                      {lang === 'ar' ? <ArrowLeft className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Step 2: Checkout Form View */}
            {step === "checkout" && (
              <form onSubmit={handleConfirmOrder} className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 flex flex-col gap-6">
                  {/* Customer Info Section */}
                  <div>
                    <h3 className="font-bold text-base mb-3 flex items-center gap-2 text-brio-green-dark">
                      <User className="w-4 h-4 text-brio-orange" />{lang === 'ar' ? 'بيانات الشحن' : 'Shipping Information'}
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <label htmlFor="checkout-name-input" className="block text-xs sm:text-sm font-bold mb-1 opacity-80">{lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}</label>
                        <div className="relative">
                          <input
                            id="checkout-name-input"
                            type="text"
                            required
                            placeholder={lang === 'ar' ? 'أدخل اسمك بالكامل' : 'Enter your full name'}
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-brio-green-dark bg-gray-50/50"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="checkout-phone-input" className="block text-xs sm:text-sm font-bold mb-1 opacity-80">{lang === 'ar' ? 'رقم الهاتف' : 'Phone Number'}</label>
                        <div className="relative">
                          <input
                            id="checkout-phone-input"
                            type="tel"
                            required
                            placeholder="010XXXXXXXX"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className={`w-full border border-black/10 rounded-xl px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-brio-green-dark bg-gray-50/50 ${lang === 'en' ? 'pl-10' : ''}`}
                          />
                          <Phone className={`w-4 h-4 absolute top-1/2 -translate-y-1/2 text-black/40 pointer-events-none ${lang === 'ar' ? 'left-3.5' : 'left-3.5'}`} />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="checkout-city-select" className="block text-xs sm:text-sm font-bold mb-1 opacity-80">{lang === 'ar' ? 'المدينة' : 'City'}</label>
                          <select
                            id="checkout-city-select"
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-brio-green-dark bg-gray-50/50"
                          >
                            <option value="القاهرة">{lang === 'ar' ? 'القاهرة' : 'Cairo'}</option>
                            <option value="الجيزة">{lang === 'ar' ? 'الجيزة' : 'Giza'}</option>
                            <option value="الأسكندرية">{lang === 'ar' ? 'الأسكندرية' : 'Alexandria'}</option>
                            <option value="المنصورة">{lang === 'ar' ? 'المنصورة' : 'Mansoura'}</option>
                            <option value="أسيوط">{lang === 'ar' ? 'أسيوط' : 'Assiut'}</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="checkout-address-input" className="block text-xs sm:text-sm font-bold mb-1 opacity-80">{lang === 'ar' ? 'العنوان التفصيلي' : 'Address Details'}</label>
                          <input
                            id="checkout-address-input"
                            type="text"
                            required
                            placeholder={lang === 'ar' ? 'اسم الشارع والمبنى' : 'Street name and building'}
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-brio-green-dark bg-gray-50/50"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Method Section */}
                  <div className="pt-2 border-t border-black/5">
                    <h3 className="font-bold text-base mb-3 flex items-center gap-2 text-brio-green-dark">
                      <CreditCard className="w-4 h-4 text-brio-orange" />{lang === 'ar' ? 'طريقة الدفع' : 'Payment Method'}
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      <label
                        className={`border rounded-xl p-3.5 flex flex-col items-center gap-2 cursor-pointer transition-all ${
                          formData.paymentMethod === "cod"
                            ? "border-brio-green-dark bg-brio-green-dark/5 font-bold"
                            : "border-black/10 opacity-70 hover:opacity-100"
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value="cod"
                          checked={formData.paymentMethod === "cod"}
                          onChange={() => setFormData({ ...formData, paymentMethod: "cod" })}
                          className="sr-only"
                        />
                        <Truck className="w-5 h-5 text-brio-green-dark" />
                        <span className="text-xs sm:text-sm text-center">{lang === 'ar' ? 'الدفع عند الاستلام' : 'Cash on Delivery'}</span>
                      </label>

                      <div
                        className="border rounded-xl p-3.5 flex flex-col items-center justify-center gap-1.5 border-black/10 bg-gray-50/80 relative overflow-hidden cursor-not-allowed opacity-75"
                        title={lang === 'ar' ? "الدفع بالبطاقة الائتمانية سينطلق قريباً" : "Credit Card payment coming soon"}
                      >
                        <span className={`absolute top-2 ${lang === 'ar' ? 'left-2' : 'right-2'} bg-brio-orange text-white text-[9px] font-bold px-2 py-0.5 rounded-full`}>
                          {lang === 'ar' ? 'قريباً' : 'Soon'}
                        </span>
                        <CreditCard className="w-5 h-5 text-black/40 mt-1" />
                        <span className="text-xs sm:text-sm text-center text-black/60 font-medium">{lang === 'ar' ? 'بطاقة ائتمان / مدى' : 'Credit Card'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Order Summary Preview */}
                  <div className="bg-gray-50 rounded-2xl p-4 border border-black/5 mt-2">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-black/50 mb-2">
                      {lang === 'ar' ? `ملخص الطلب (${items.length} منتجات)` : `Order Summary (${items.length} items)`}
                    </h4>
                    <div className="space-y-1.5 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="opacity-70">{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span>
                        <span className="font-semibold">{translatePrice(subtotal.toFixed(2) + " جنيه", lang, currency, exchangeRates)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="opacity-70">{lang === 'ar' ? 'مصاريف الشحن' : 'Shipping Fees'}</span>
                        <span className="font-semibold">{translatePrice(shipping.toFixed(2) + " جنيه", lang, currency, exchangeRates)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-sm sm:text-base pt-2 border-t border-black/10 mt-1">
                        <span>{lang === 'ar' ? 'المبلغ الإجمالي' : 'Total Amount'}</span>
                        <span className="text-brio-orange">{translatePrice(total.toFixed(2) + " جنيه", lang, currency, exchangeRates)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Submit */}
                <div className="p-4 sm:p-6 bg-white border-t border-black/5 shrink-0">
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full bg-brio-orange text-white rounded-full font-bold py-3.5 sm:py-4 text-base flex items-center justify-center gap-2 hover:bg-[#ff5633] transition-colors active:scale-95 cursor-pointer disabled:opacity-75"
                  >
                    {isProcessing ? (
                      <span>{lang === 'ar' ? 'جاري تأكيد الطلب...' : 'Confirming order...'}</span>
                    ) : (
                      <>
                        <span>{lang === 'ar' ? 'تأكيد الطلب الآن' : 'Confirm Order Now'}</span>
                        <CheckCircle className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Step 3: Order Success Screen */}
            {step === "success" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex-1 flex flex-col items-center justify-center p-6 text-center"
              >
                <div className="w-20 h-20 rounded-full bg-brio-lime/40 text-brio-green-dark flex items-center justify-center mb-5">
                  <CheckCircle className="w-12 h-12 text-brio-green-dark" />
                </div>
                <h3 className="text-2xl font-bold mb-2">{getTranslatedString("تم تأكيد طلبك بنجاح!", lang)}</h3>
                <p className="text-xs text-brio-orange font-bold bg-brio-orange/10 px-3 py-1 rounded-full mb-4">
                  {lang === 'ar' ? 'رقم الطلب:' : 'Order Number:'} {orderId}
                </p>
                <p className="text-sm opacity-80 mb-6 leading-relaxed max-w-xs">
                  {getTranslatedString("شكراً لتسوقك معنا. سيتم التواصل معك قريباً لتأكيد موعد التوصيل.", lang)}
                </p>

                <div className={`w-full bg-gray-50 rounded-2xl p-4 border border-black/5 ${lang === 'ar' ? 'text-right' : 'text-left'} mb-6 text-xs space-y-2`}>
                  <div className="flex justify-between">
                    <span className="opacity-60">{lang === 'ar' ? 'طريقة الدفع:' : 'Payment Method:'}</span>
                    <span className="font-bold">
                      {formData.paymentMethod === "cod" ? (lang === 'ar' ? "الدفع عند الاستلام" : "Cash on Delivery") : (lang === 'ar' ? "بطاقة ائتمانية" : "Credit Card")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-60">{lang === 'ar' ? 'المدينة والعنوان:' : 'City & Address:'}</span>
                    <span className="font-bold">{lang === 'en' ? (formData.city === 'القاهرة' ? 'Cairo' : formData.city) : formData.city} - {formData.address || (lang === 'ar' ? "العنوان المسجل" : "Registered Address")}</span>
                  </div>
                </div>

                <button
                  onClick={handleClose}
                  className="bg-brio-orange text-white rounded-full font-bold px-8 py-3.5 text-base hover:bg-[#ff5633] transition-colors cursor-pointer w-full max-w-xs"
                >
                  {getTranslatedString("متابعة التسوق", lang)}
                </button>
              </motion.div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

