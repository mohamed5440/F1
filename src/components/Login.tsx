import { useState, useEffect } from "react";
import { X, Lock, User, Eye, EyeOff } from "lucide-react";
import { motion } from "motion/react";

interface LoginProps {
  onBack: () => void;
  onLogin: () => void;
}

export default function Login({ onBack, onLogin }: LoginProps) {
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 font-sans text-brio-green-dark overflow-hidden"
      dir="rtl"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 z-0 bg-black/40 backdrop-blur-md"
        onClick={onBack}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative z-10 bg-white rounded-2xl w-full max-w-md overflow-hidden border border-black/10 max-h-[85vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-black/5 shrink-0">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-brio-green-dark" />
            <h2 className="text-lg font-bold">
              تسجيل دخول آمن إلى لوحة التحكم
            </h2>
          </div>
          <button
            onClick={onBack}
            className="p-1.5 hover:bg-black/5 rounded-md transition-colors text-black/50 hover:text-black cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-6 text-right flex-1 overflow-y-auto overscroll-contain">
          <form
            id="admin-login-form"
            onSubmit={(e) => {
              e.preventDefault();
              onLogin();
            }}
            className="flex flex-col gap-4 sm:gap-5"
          >
            <div>
              <div className="flex items-center gap-2 mb-1.5 opacity-90">
                <User className="w-4 h-4" />
                <label htmlFor="login-username" className="text-sm font-bold">
                  اسم المستخدم
                </label>
              </div>
              <input
                id="login-username"
                type="text"
                required
                className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-brio-green-dark transition-colors bg-white text-right"
                placeholder="أدخل اسم المستخدم"
                dir="rtl"
              />
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1.5 opacity-90 mt-1">
                <Lock className="w-4 h-4" />
                <label htmlFor="login-password" className="text-sm font-bold">
                  كلمة المرور
                </label>
              </div>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/40 hover:text-black/70 p-1 transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  className="w-full border border-black/10 rounded-xl pl-10 pr-4 py-3 text-sm sm:text-base focus:outline-none focus:border-brio-green-dark transition-colors bg-white text-right"
                  placeholder="أدخل كلمة المرور"
                  dir="rtl"
                />
              </div>
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              className="w-full bg-brio-orange text-white rounded-full font-bold px-6 py-3 sm:py-3.5 text-base hover:bg-[#ff5633] transition-colors active:scale-95 mt-4 cursor-pointer"
            >
              تسجيل الدخول
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
