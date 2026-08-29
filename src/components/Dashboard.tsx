import { useState, useEffect, useMemo, type Dispatch, type SetStateAction, type FormEvent } from "react";
import { Package, Plus, LogOut, Edit2, Trash2, Grid, ShoppingBag, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ProductType, CategoryType, OrderType, OrderStatus } from "../types";
import { normalizeArabic, handleImageError } from "../utils/text";
import ImagePicker from "./ImagePicker";
import OrdersView from "./OrdersView";
import FAQ from "./FAQ";

interface DashboardProps {
  products: ProductType[];
  setProducts: Dispatch<SetStateAction<ProductType[]>>;
  categories: CategoryType[];
  setCategories: Dispatch<SetStateAction<CategoryType[]>>;
  orders: OrderType[];
  setOrders: Dispatch<SetStateAction<OrderType[]>>;
  onLogout: () => void;
}

export default function Dashboard({
  products,
  setProducts,
  categories,
  setCategories,
  orders,
  setOrders,
  onLogout,
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<"orders" | "products" | "categories">("orders");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductType | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    stock: "",
    category: categories[0]?.name || "عسل",
    image: "",
  });

  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryType | null>(null);
  const [newCategory, setNewCategory] = useState({
    name: "",
    description: "",
    image: "",
  });

  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("الكل");

  const newOrdersCount = useMemo(() => orders.filter((o) => o.status === "جديد").length, [orders]);

  useEffect(() => {
    const isModalOpen =
      isAddModalOpen ||
      isAddCategoryModalOpen ||
      Boolean(editingProduct) ||
      Boolean(editingCategory);
    if (isModalOpen) {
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
  }, [isAddModalOpen, isAddCategoryModalOpen, editingProduct, editingCategory]);

  const handleUpdateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  };


  const handleDeleteProduct = (id: number) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSaveEditedProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setProducts((prev) =>
      prev.map((p) => (p.id === editingProduct.id ? editingProduct : p))
    );
    setEditingProduct(null);
  };

  const handleAddProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) return;
    const added: ProductType = {
      id: Date.now(),
      name: newProduct.name,
      price: `${newProduct.price} جنيه`,
      stock: parseInt(newProduct.stock) || 10,
      image: newProduct.image || "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&auto=format&fit=crop&q=80",
      category: newProduct.category,
      badge: "جديد",
    };
    setProducts((prev) => [...prev, added]);
    setNewProduct({
      name: "",
      price: "",
      stock: "",
      category: categories[0]?.name || "عسل",
      image: "",
    });
    setIsAddModalOpen(false);
  };

  const handleAddCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!newCategory.name) return;
    const addedCat: CategoryType = {
      id: Date.now(),
      name: newCategory.name,
      query: newCategory.name,
      image: newCategory.image || "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80",
      alt: newCategory.name,
      description: newCategory.description,
    };
    setCategories((prev) => [...prev, addedCat]);
    setNewCategory({
      name: "",
      description: "",
      image: "",
    });
    setIsAddCategoryModalOpen(false);
  };

  const handleSaveEditedCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    setCategories((prev) =>
      prev.map((c) => (c.id === editingCategory.id ? editingCategory : c))
    );
    setEditingCategory(null);
  };

  const handleDeleteCategory = (id: number) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategoryFilter === "الكل") return true;
      const pCatNorm = normalizeArabic(p.category || "");
      const selNorm = normalizeArabic(selectedCategoryFilter);
      return pCatNorm.includes(selNorm) || selNorm.includes(pCatNorm);
    });
  }, [products, selectedCategoryFilter]);

  return (
    <div className="min-h-screen bg-white text-brio-green-dark flex flex-col md:flex-row font-sans">
      {/* Sidebar */}
      <aside className="w-full md:w-64 md:h-screen md:sticky md:top-0 bg-brio-green-dark text-white flex flex-col shrink-0 z-30">
        <div className="p-4 md:p-6 border-b border-white/10 flex justify-between items-center md:items-start md:flex-col">
          <div>
            <h1 className="text-xl md:text-2xl font-bold uppercase whitespace-nowrap">
              فطرة أورجانيكس
            </h1>
            <p className="text-brio-lime text-xs md:text-sm font-bold mt-1">
              لوحة التحكم
            </p>
          </div>
          <button
            id="mobile-logout-btn"
            onClick={onLogout}
            className="md:hidden flex items-center gap-2 px-3 py-2 rounded-lg font-bold text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            <span className="hidden sm:inline">خروج</span>
          </button>
        </div>

        <nav className="flex-1 p-2 md:p-4 flex flex-row md:flex-col gap-2 overflow-x-auto no-scrollbar">
          <button
            id="dashboard-nav-orders"
            onClick={() => setActiveTab("orders")}
            className={`flex items-center justify-between gap-2 md:gap-3 px-4 py-2 md:py-3 rounded-xl font-bold transition-colors whitespace-nowrap cursor-pointer text-start ${
              activeTab === "orders"
                ? "bg-white/10 text-brio-lime"
                : "text-white/70 hover:text-white hover:bg-white/5"
            }`}
          >
            <div className="flex items-center gap-2 md:gap-3">
              <ShoppingBag className="w-5 h-5" />
              <span>الطلبات</span>
            </div>
            {newOrdersCount > 0 && (
              <span className="bg-brio-orange text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                {newOrdersCount} جديد
              </span>
            )}
          </button>
          <button
            id="dashboard-nav-products"
            onClick={() => setActiveTab("products")}
            className={`flex items-center gap-2 md:gap-3 px-4 py-2 md:py-3 rounded-xl font-bold transition-colors whitespace-nowrap cursor-pointer text-start ${
              activeTab === "products"
                ? "bg-white/10 text-brio-lime"
                : "text-white/70 hover:text-white hover:bg-white/5"
            }`}
          >
            <Package className="w-5 h-5" />
            المنتجات ({products.length})
          </button>
          <button
            id="dashboard-nav-categories"
            onClick={() => setActiveTab("categories")}
            className={`flex items-center gap-2 md:gap-3 px-4 py-2 md:py-3 rounded-xl font-bold transition-colors whitespace-nowrap cursor-pointer text-start ${
              activeTab === "categories"
                ? "bg-white/10 text-brio-lime"
                : "text-white/70 hover:text-white hover:bg-white/5"
            }`}
          >
            <Grid className="w-5 h-5" />
            التصنيفات ({categories.length})
          </button>
        </nav>

        <div className="hidden md:block p-4 border-t border-white/10">
          <button
            id="desktop-logout-btn"
            onClick={onLogout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl font-bold text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-white p-4 md:p-10 w-full max-w-full min-w-0 flex flex-col min-h-screen">
        <AnimatePresence mode="wait">
          {activeTab === "orders" ? (
            <motion.div
              key="orders-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <OrdersView
                orders={orders}
                onUpdateStatus={handleUpdateOrderStatus}
                onDeleteOrder={handleDeleteOrder}
              />
            </motion.div>
          ) : activeTab === "categories" ? (

            /* ==================== CATEGORIES SECTION ==================== */
            <motion.div
              key="categories-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-5"
            >
            {/* Unified Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-gray-200">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-brio-green-dark flex items-center gap-2">
                  <Grid className="w-6 h-6 text-brio-orange" />
                  تصنيفات المتجر ({categories.length})
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  إدارة الأقسام والتصنيفات وعرض المنتجات التابعة لها
                </p>
              </div>
              <button
                id="add-category-btn"
                onClick={() => setIsAddCategoryModalOpen(true)}
                className="flex items-center gap-1.5 bg-brio-orange text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold hover:bg-[#ff5633] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة تصنيف جديد</span>
              </button>
            </div>

            {/* Category Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {categories.map((cat) => {
                const productCount = products.filter((p) => {
                  const pCatNorm = normalizeArabic(p.category || "");
                  const catNorm = normalizeArabic(cat.name);
                  return pCatNorm.includes(catNorm) || catNorm.includes(pCatNorm);
                }).length;

                return (
                  <div
                    key={cat.id}
                    className="group cursor-pointer flex flex-col relative rounded-xl overflow-hidden aspect-square border border-gray-200 bg-gray-100 transition-all"
                  >
                    {/* Background Image */}
                    <img
                      src={cat.image}
                      alt={cat.name}
                      referrerPolicy="no-referrer"
                      onError={handleImageError}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 filter saturate-[1.05] brightness-[1.02]"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent group-hover:from-black/70 transition-colors" />

                    {/* Top Overlay Controls & Badges */}
                    <div className="absolute top-3 inset-x-3 flex justify-between items-center z-20">
                      <span className="bg-brio-lime text-brio-green-dark text-xs font-bold px-2.5 py-1 rounded-md">
                        {productCount} منتجات
                      </span>

                      <div className="flex items-center gap-1 bg-black/50 p-1 rounded-lg border border-white/20">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingCategory(cat);
                          }}
                          title="تعديل التصنيف"
                          className="p-1 hover:text-brio-lime text-white transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCategory(cat.id);
                          }}
                          title="حذف التصنيف"
                          className="p-1 hover:text-red-400 text-white transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Center Title */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-4 z-10 text-center">
                      <h3 className="text-white text-lg sm:text-xl font-bold">
                        {cat.name}
                      </h3>
                      {cat.description && (
                        <p className="text-white/80 text-xs mt-1 max-w-xs line-clamp-2">
                          {cat.description}
                        </p>
                      )}
                    </div>

                    {/* Bottom Quick Filter Action */}
                    <div className="absolute bottom-3 inset-x-3 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => {
                          setSelectedCategoryFilter(cat.name);
                          setActiveTab("products");
                        }}
                        className="w-full bg-white/90 hover:bg-white text-brio-green-dark text-xs font-bold py-1.5 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        عرض المنتجات ({productCount})
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        ) : (
          /* ==================== PRODUCTS SECTION ==================== */
          <motion.div
            key="products-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-5"
          >
            {/* Unified Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-gray-200">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-brio-green-dark flex items-center gap-2">
                  <Package className="w-6 h-6 text-brio-orange" />
                  منتجات المتجر ({filteredProducts.length})
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  إدارة المنتجات والمخزون والأسعار وتخصيص الأقسام
                </p>
              </div>
              <button
                id="add-product-btn"
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-1.5 bg-brio-orange text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold hover:bg-[#ff5633] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة منتج جديد</span>
              </button>
            </div>

            {/* Unified Filter Pills Bar */}
            <div className="flex items-center gap-1 overflow-x-auto bg-gray-50 p-2.5 rounded-xl border border-gray-200 no-scrollbar">
              <span className="text-xs text-gray-500 font-bold ml-2 whitespace-nowrap">القسم:</span>
              <button
                onClick={() => setSelectedCategoryFilter("الكل")}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategoryFilter === "الكل"
                    ? "bg-brio-green-dark text-white"
                    : "bg-white text-gray-700 hover:bg-gray-200 border border-gray-200"
                }`}
              >
                الكل ({products.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategoryFilter(cat.name)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategoryFilter === cat.name
                      ? "bg-brio-green-dark text-white"
                      : "bg-white text-gray-700 hover:bg-gray-200 border border-gray-200"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Unified Table View */}
            {filteredProducts.length === 0 ? (
              <div className="bg-gray-50 rounded-xl p-8 text-center border border-gray-200">
                <p className="text-sm font-bold text-gray-500">لا توجد منتجات في هذا القسم</p>
              </div>
            ) : (
              <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
                {/* Mobile View */}
                <div className="md:hidden flex flex-col divide-y divide-gray-100">
                  {filteredProducts.map((product) => (
                    <div
                      key={product.id}
                      className="p-3.5 flex flex-col gap-3 hover:bg-gray-50/80 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 shrink-0 border border-gray-200">
                          <img
                            src={product.image}
                            alt={product.name}
                            onError={handleImageError}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex flex-col flex-1">
                          <span className="font-bold text-sm text-brio-green-dark">{product.name}</span>
                          <span className="text-xs text-gray-500">{product.category}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-brio-orange">{product.price}</span>
                        <span className="bg-brio-lime/20 text-brio-green-dark px-2.5 py-0.5 rounded-md font-bold">
                          المخزون: {product.stock} حبة
                        </span>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                        <button
                          onClick={() => setEditingProduct(product)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-bold text-brio-green-dark hover:bg-gray-100 rounded-lg cursor-pointer border border-gray-200"
                        >
                          <Edit2 className="w-3.5 h-3.5" /> تعديل
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-lg cursor-pointer border border-red-200"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> حذف
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop View */}
                <div className="hidden md:block overflow-x-auto w-full">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-gray-100 border-b border-gray-200 text-brio-green-dark font-bold">
                      <tr>
                        <th className="p-3">المنتج</th>
                        <th className="p-3">القسم</th>
                        <th className="p-3">السعر</th>
                        <th className="p-3">المخزون</th>
                        <th className="p-3 text-center">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredProducts.map((product) => (
                        <tr
                          key={product.id}
                          className="hover:bg-gray-50/80 transition-colors"
                        >
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 shrink-0 border border-gray-200">
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  onError={handleImageError}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <span className="font-bold text-brio-green-dark">
                                {product.name}
                              </span>
                            </div>
                          </td>
                          <td className="p-3 text-gray-600">
                            {product.category}
                          </td>
                          <td className="p-3 font-bold text-brio-orange whitespace-nowrap">
                            {product.price}
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            <span className="bg-brio-lime/20 text-brio-green-dark px-2 py-0.5 rounded-md text-xs font-bold">
                              {product.stock} حبة
                            </span>
                          </td>
                          <td className="p-3 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => setEditingProduct(product)}
                                title="تعديل"
                                className="p-1.5 text-brio-green-dark hover:bg-gray-100 rounded-lg cursor-pointer"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(product.id)}
                                title="حذف"
                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* FAQ Section Below Products */}
            <div className="mt-6 border-t border-gray-200 pt-6">
              <FAQ />
            </div>
          </motion.div>
        )}
        </AnimatePresence>

        {/* ==================== MODALS ==================== */}

        {/* Add Product Modal */}
        <AnimatePresence>
          {isAddModalOpen && (
            <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 overflow-hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsAddModalOpen(false)}
                className="absolute inset-0 bg-black/40"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="relative bg-white rounded-xl w-full max-w-md flex flex-col border border-gray-300 overflow-hidden text-brio-green-dark max-h-[85vh] z-10"
                dir="rtl"
              >
                <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 shrink-0">
                  <h3 className="font-bold text-base text-brio-green-dark">إضافة منتج جديد</h3>
                  <button
                    onClick={() => setIsAddModalOpen(false)}
                    className="p-1 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleAddProduct} className="flex flex-col flex-1 overflow-hidden">
                  <div className="p-4 flex flex-col gap-3 text-xs flex-1 overflow-y-auto overscroll-contain">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">اسم المنتج</label>
                      <input
                        id="new-product-name"
                        type="text"
                        required
                        value={newProduct.name}
                        onChange={(e) =>
                          setNewProduct({ ...newProduct, name: e.target.value })
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brio-green-dark"
                        placeholder="مثال: زيت الأوميجا المعصور"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">السعر (جنيه)</label>
                        <input
                          id="new-product-price"
                          type="number"
                          required
                          value={newProduct.price}
                          onChange={(e) =>
                            setNewProduct({ ...newProduct, price: e.target.value })
                          }
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brio-green-dark"
                          placeholder="35.00"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">المخزون</label>
                        <input
                          id="new-product-stock"
                          type="number"
                          required
                          value={newProduct.stock}
                          onChange={(e) =>
                            setNewProduct({ ...newProduct, stock: e.target.value })
                          }
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brio-green-dark"
                          placeholder="100"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">القسم</label>
                      <select
                        id="new-product-category"
                        value={newProduct.category}
                        onChange={(e) =>
                          setNewProduct({ ...newProduct, category: e.target.value })
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brio-green-dark bg-white"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <ImagePicker
                      label="صورة المنتج"
                      currentImage={newProduct.image}
                      onImageChange={(imageUrl) =>
                        setNewProduct({ ...newProduct, image: imageUrl })
                      }
                    />
                  </div>

                  <div className="p-4 border-t border-gray-200 bg-gray-50 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(false)}
                      className="px-4 py-2 rounded-lg border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-brio-orange text-white text-xs font-bold hover:bg-[#ff5633] transition-colors cursor-pointer"
                    >
                      حفظ المنتج
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Edit Product Modal */}
        <AnimatePresence>
          {editingProduct && (
            <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 overflow-hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setEditingProduct(null)}
                className="absolute inset-0 bg-black/40"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="relative bg-white rounded-xl w-full max-w-md flex flex-col border border-gray-300 overflow-hidden text-brio-green-dark max-h-[85vh] z-10"
                dir="rtl"
              >
                <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 shrink-0">
                  <h3 className="font-bold text-base text-brio-green-dark">تعديل المنتج</h3>
                  <button
                    onClick={() => setEditingProduct(null)}
                    className="p-1 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveEditedProduct} className="flex flex-col flex-1 overflow-hidden">
                  <div className="p-4 flex flex-col gap-3 text-xs flex-1 overflow-y-auto overscroll-contain">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">اسم المنتج</label>
                      <input
                        type="text"
                        required
                        value={editingProduct.name}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, name: e.target.value })
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brio-green-dark"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">السعر</label>
                        <input
                          type="text"
                          required
                          value={editingProduct.price}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, price: e.target.value })
                          }
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brio-green-dark"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">المخزون</label>
                        <input
                          type="number"
                          required
                          value={editingProduct.stock || 0}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              stock: parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brio-green-dark"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">القسم</label>
                      <select
                        value={editingProduct.category || categories[0]?.name || "عسل سدر وفاخر"}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, category: e.target.value })
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brio-green-dark bg-white"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <ImagePicker
                      label="صورة المنتج"
                      currentImage={editingProduct.image}
                      onImageChange={(imageUrl) =>
                        setEditingProduct({ ...editingProduct, image: imageUrl })
                      }
                    />
                  </div>

                  <div className="p-4 border-t border-gray-200 bg-gray-50 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="px-4 py-2 rounded-lg border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-brio-orange text-white text-xs font-bold hover:bg-[#ff5633] transition-colors cursor-pointer"
                    >
                      حفظ التغييرات
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Add Category Modal */}
        <AnimatePresence>
          {isAddCategoryModalOpen && (
            <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 overflow-hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsAddCategoryModalOpen(false)}
                className="absolute inset-0 bg-black/40"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="relative bg-white rounded-xl w-full max-w-md flex flex-col border border-gray-300 overflow-hidden text-brio-green-dark max-h-[85vh] z-10"
                dir="rtl"
              >
                <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 shrink-0">
                  <h3 className="font-bold text-base text-brio-green-dark">إضافة تصنيف جديد</h3>
                  <button
                    onClick={() => setIsAddCategoryModalOpen(false)}
                    className="p-1 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleAddCategory} className="flex flex-col flex-1 overflow-hidden">
                  <div className="p-4 flex flex-col gap-3 text-xs flex-1 overflow-y-auto overscroll-contain">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">اسم القسم / التصنيف</label>
                      <input
                        id="new-category-name"
                        type="text"
                        required
                        value={newCategory.name}
                        onChange={(e) =>
                          setNewCategory({ ...newCategory, name: e.target.value })
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brio-green-dark"
                        placeholder="مثال: العناية بالبشرة"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">الوصف المختصر</label>
                      <input
                        id="new-category-description"
                        type="text"
                        value={newCategory.description}
                        onChange={(e) =>
                          setNewCategory({ ...newCategory, description: e.target.value })
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brio-green-dark"
                        placeholder="وصف اختياري يظهر ببطاقة التصنيف"
                      />
                    </div>
                    <ImagePicker
                      label="صورة التصنيف"
                      currentImage={newCategory.image}
                      onImageChange={(imageUrl) =>
                        setNewCategory({ ...newCategory, image: imageUrl })
                      }
                    />
                  </div>

                  <div className="p-4 border-t border-gray-200 bg-gray-50 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddCategoryModalOpen(false)}
                      className="px-4 py-2 rounded-lg border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-brio-orange text-white text-xs font-bold hover:bg-[#ff5633] transition-colors cursor-pointer"
                    >
                      حفظ التصنيف
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Edit Category Modal */}
        <AnimatePresence>
          {editingCategory && (
            <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 overflow-hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setEditingCategory(null)}
                className="absolute inset-0 bg-black/40"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="relative bg-white rounded-xl w-full max-w-md flex flex-col border border-gray-300 overflow-hidden text-brio-green-dark max-h-[85vh] z-10"
                dir="rtl"
              >
                <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 shrink-0">
                  <h3 className="font-bold text-base text-brio-green-dark">تعديل التصنيف</h3>
                  <button
                    onClick={() => setEditingCategory(null)}
                    className="p-1 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveEditedCategory} className="flex flex-col flex-1 overflow-hidden">
                  <div className="p-4 flex flex-col gap-3 text-xs flex-1 overflow-y-auto overscroll-contain">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">اسم القسم / التصنيف</label>
                      <input
                        type="text"
                        required
                        value={editingCategory.name}
                        onChange={(e) =>
                          setEditingCategory({ ...editingCategory, name: e.target.value })
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brio-green-dark"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">الوصف المختصر</label>
                      <input
                        type="text"
                        value={editingCategory.description || ""}
                        onChange={(e) =>
                          setEditingCategory({ ...editingCategory, description: e.target.value })
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brio-green-dark"
                      />
                    </div>
                    <ImagePicker
                      label="صورة التصنيف"
                      currentImage={editingCategory.image}
                      onImageChange={(imageUrl) =>
                        setEditingCategory({ ...editingCategory, image: imageUrl })
                      }
                    />
                  </div>

                  <div className="p-4 border-t border-gray-200 bg-gray-50 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingCategory(null)}
                      className="px-4 py-2 rounded-lg border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-brio-orange text-white text-xs font-bold hover:bg-[#ff5633] transition-colors cursor-pointer"
                    >
                      حفظ التغييرات
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
