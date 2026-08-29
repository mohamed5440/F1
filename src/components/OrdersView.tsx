import { useState, useEffect, useMemo } from "react";
import {
  Search,
  ShoppingBag,
  Eye,
  Trash2,
  X,
  Copy,
  Check,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { OrderType, OrderStatus } from "../types";
import { normalizeArabic } from "../utils/text";

interface OrdersViewProps {
  orders: OrderType[];
  onUpdateStatus: (orderId: string, newStatus: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
}

const STATUS_OPTIONS: OrderStatus[] = [
  "جديد",
  "قيد المعالجة",
  "تم الشحن",
  "مكتمل",
  "ملغى",
];

export default function OrdersView({
  orders,
  onUpdateStatus,
  onDeleteOrder,
}: OrdersViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("الكل");
  const [viewingOrder, setViewingOrder] = useState<OrderType | null>(null);
  const [copiedInvoice, setCopiedInvoice] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<OrderType | null>(null);

  useEffect(() => {
    const isModalOpen = Boolean(viewingOrder) || Boolean(orderToDelete);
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
  }, [viewingOrder, orderToDelete]);

  const totalOrdersCount = orders.length;
  const newOrdersCount = useMemo(() => orders.filter((o) => o.status === "جديد").length, [orders]);
  const processingOrdersCount = useMemo(() => orders.filter((o) => o.status === "قيد المعالجة").length, [orders]);
  const completedOrdersCount = useMemo(() => orders.filter((o) => o.status === "مكتمل").length, [orders]);
  const totalRevenue = useMemo(() => orders
    .filter((o) => o.status !== "ملغى")
    .reduce((sum, o) => sum + o.totalAmount, 0), [orders]);

  const normSearch = useMemo(() => normalizeArabic(searchQuery), [searchQuery]);
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (selectedStatus !== "الكل" && order.status !== selectedStatus) {
        return false;
      }
      if (!normSearch) return true;
      return (
        normalizeArabic(order.id).includes(normSearch) ||
        normalizeArabic(order.customerName).includes(normSearch) ||
        normalizeArabic(order.phone).includes(normSearch) ||
        normalizeArabic(order.city).includes(normSearch) ||
        normalizeArabic(order.address).includes(normSearch)
      );
    });
  }, [orders, selectedStatus, normSearch]);

  const getStatusBadgeStyle = (status: OrderStatus) => {
    switch (status) {
      case "جديد":
        return "bg-amber-100 text-amber-900 border-amber-300";
      case "قيد المعالجة":
        return "bg-blue-100 text-blue-900 border-blue-300";
      case "تم الشحن":
        return "bg-purple-100 text-purple-900 border-purple-300";
      case "مكتمل":
        return "bg-emerald-100 text-emerald-900 border-emerald-300";
      case "ملغى":
        return "bg-rose-100 text-rose-900 border-rose-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const formatDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleString("ar-EG", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoStr;
    }
  };

  const handleCopyInvoice = () => {
    if (!viewingOrder) return;
    const itemsText = viewingOrder.items
      .map(
        (it) =>
          `- ${it.name} (${it.type}): ${it.quantity} × ${it.price.toFixed(2)} جنيه`
      )
      .join("\n");

    const text = `
فاتورة طلب فطرة أورجانيكس
---------------------------
رقم الطلب: ${viewingOrder.id}
تاريخ الطلب: ${formatDate(viewingOrder.createdAt)}
العميل: ${viewingOrder.customerName}
الهاتف: ${viewingOrder.phone}
العنوان: ${viewingOrder.city} - ${viewingOrder.address}
${viewingOrder.notes ? `ملاحظات: ${viewingOrder.notes}\n` : ""}
المنتجات:
${itemsText}

الإجمالي الكلي: ${viewingOrder.totalAmount.toFixed(2)} جنيه
حالة الطلب: ${viewingOrder.status}
طريقة الدفع: ${viewingOrder.paymentMethod}
---------------------------
`.trim();

    navigator.clipboard.writeText(text);
    setCopiedInvoice(true);
    setTimeout(() => setCopiedInvoice(false), 2000);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-gray-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-brio-green-dark flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-brio-orange" />
            طلبات العملاء
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            عرض ومعالجة كافة طلبات الشراء وتغيير الحالات
          </p>
        </div>
      </div>

      {/* Simplified KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
        <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
          <span className="text-gray-500 font-bold block">الكل</span>
          <span className="text-lg font-bold text-brio-green-dark mt-0.5 block">
            {totalOrdersCount}
          </span>
        </div>

        <div className="bg-amber-50 p-3 rounded-xl border border-amber-200">
          <span className="text-amber-800 font-bold block">جديد</span>
          <span className="text-lg font-bold text-amber-900 mt-0.5 block">
            {newOrdersCount}
          </span>
        </div>

        <div className="bg-blue-50 p-3 rounded-xl border border-blue-200">
          <span className="text-blue-800 font-bold block">قيد المعالجة</span>
          <span className="text-lg font-bold text-blue-900 mt-0.5 block">
            {processingOrdersCount}
          </span>
        </div>

        <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200">
          <span className="text-emerald-800 font-bold block">مكتمل</span>
          <span className="text-lg font-bold text-emerald-900 mt-0.5 block">
            {completedOrdersCount}
          </span>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-brio-green-dark text-white p-3 rounded-xl">
          <span className="text-brio-lime font-bold block">الإجمالي</span>
          <span className="text-lg font-bold mt-0.5 block">
            {totalRevenue.toFixed(2)} جنيه
          </span>
        </div>
      </div>

      {/* Simple Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-2 items-center justify-between bg-gray-50 p-2.5 rounded-xl border border-gray-200">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث بالاسم، الرقم، المدينة..."
            className="w-full pl-3 pr-9 py-1.5 rounded-lg border border-gray-300 bg-white text-xs focus:outline-none focus:border-brio-green-dark"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto no-scrollbar py-0.5">
          {["الكل", ...STATUS_OPTIONS].map((status) => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                selectedStatus === status
                  ? "bg-brio-green-dark text-white"
                  : "bg-white text-gray-700 hover:bg-gray-200 border border-gray-200"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List / Table */}
      {filteredOrders.length === 0 ? (
        <div className="bg-gray-50 rounded-xl p-8 text-center border border-gray-200">
          <p className="text-sm font-bold text-gray-500">لا توجد طلبات مطابقة</p>
        </div>
      ) : (
        <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
          {/* Mobile Card View */}
          <div className="md:hidden flex flex-col divide-y divide-gray-100">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="p-3.5 flex flex-col gap-2.5 hover:bg-gray-50/80 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-xs text-brio-green-dark bg-gray-100 px-2 py-0.5 rounded">
                    {order.id}
                  </span>
                  <span className="text-[11px] text-gray-400">
                    {formatDate(order.createdAt)}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-brio-green-dark">{order.customerName}</div>
                    <a href={`tel:${order.phone}`} className="text-xs text-gray-500 dir-ltr inline-block hover:underline">
                      {order.phone}
                    </a>
                    <div className="text-xs text-gray-600 mt-0.5">{order.city}</div>
                  </div>
                  <div className="text-end">
                    <span className="font-bold text-sm text-brio-orange block">
                      {order.totalAmount.toFixed(2)} جنيه
                    </span>
                  </div>
                </div>

                <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded-lg">
                  <span className="font-bold text-gray-500 ml-1">المنتجات:</span>
                  {order.items.map((i) => `${i.name} (${i.quantity})`).join("، ")}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
                  <select
                    value={order.status}
                    onChange={(e) =>
                      onUpdateStatus(order.id, e.target.value as OrderStatus)
                    }
                    className={`text-xs font-bold px-2 py-1 rounded-md border cursor-pointer focus:outline-none ${getStatusBadgeStyle(
                      order.status
                    )}`}
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st} className="bg-white text-gray-900 font-normal">
                        {st}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setViewingOrder(order)}
                      className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-brio-green-dark hover:bg-gray-100 rounded-lg border border-gray-200 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> تفاصيل
                    </button>
                    <button
                      onClick={() => setOrderToDelete(order)}
                      className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-50 rounded-lg border border-red-200 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> حذف
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop & Tablet Table View */}
          <div className="hidden md:block overflow-x-auto w-full">
            <table className="w-full text-right text-xs">
              <thead className="bg-gray-100 border-b border-gray-200 text-brio-green-dark font-bold">
                <tr>
                  <th className="p-3">الطلب</th>
                  <th className="p-3">العميل</th>
                  <th className="p-3">المدينة والرمز</th>
                  <th className="p-3">المنتجات</th>
                  <th className="p-3">المبلغ</th>
                  <th className="p-3">التاريخ</th>
                  <th className="p-3">الحالة</th>
                  <th className="p-3 text-center">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="p-3 font-mono font-bold text-brio-green-dark">
                      {order.id}
                    </td>
                    <td className="p-3">
                      <div className="font-bold text-brio-green-dark">{order.customerName}</div>
                      <a href={`tel:${order.phone}`} className="text-gray-500 dir-ltr inline-block hover:underline">
                        {order.phone}
                      </a>
                    </td>
                    <td className="p-3 text-gray-600">
                      {order.city}
                    </td>
                    <td className="p-3">
                      <span className="font-medium text-gray-700">
                        {order.items.map((i) => i.name).join("، ")}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-brio-orange whitespace-nowrap">
                      {order.totalAmount.toFixed(2)} جنيه
                    </td>
                    <td className="p-3 text-gray-500 whitespace-nowrap">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          onUpdateStatus(order.id, e.target.value as OrderStatus)
                        }
                        className={`text-xs font-bold px-2 py-1 rounded-md border cursor-pointer focus:outline-none ${getStatusBadgeStyle(
                          order.status
                        )}`}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st} className="bg-white text-gray-900 font-normal">
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => setViewingOrder(order)}
                          title="التفاصيل"
                          className="p-1.5 text-brio-green-dark hover:bg-gray-100 rounded-lg cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setOrderToDelete(order)}
                          title="حذف"
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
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

      {/* Minimal Order Details Modal */}
      <AnimatePresence>
        {viewingOrder && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingOrder(null)}
              className="absolute inset-0 bg-black/40"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="relative bg-white rounded-xl w-full max-w-lg flex flex-col border border-gray-300 overflow-hidden text-brio-green-dark max-h-[85vh] z-10"
              dir="rtl"
            >
              {/* Modal Header */}
              <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 shrink-0">
                <div>
                  <h3 className="font-bold text-base text-brio-green-dark">
                    تفاصيل الطلب {viewingOrder.id}
                  </h3>
                  <p className="text-xs text-gray-500">{formatDate(viewingOrder.createdAt)}</p>
                </div>
                <button
                  onClick={() => setViewingOrder(null)}
                  className="p-1 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-4 flex flex-col gap-3 text-xs flex-1 overflow-y-auto overscroll-contain">
                <div className="bg-gray-50 rounded-lg p-3 border border-gray-200 grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-gray-400 block">الاسم:</span>
                    <span className="font-bold">{viewingOrder.customerName}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">الهاتف:</span>
                    <a href={`tel:${viewingOrder.phone}`} className="font-bold dir-ltr inline-block hover:underline">
                      {viewingOrder.phone}
                    </a>
                  </div>
                  <div>
                    <span className="text-gray-400 block">المدينة والعنوان:</span>
                    <span className="font-bold">{viewingOrder.city} - {viewingOrder.address}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">الحالة:</span>
                    <select
                      value={viewingOrder.status}
                      onChange={(e) => {
                        const newSt = e.target.value as OrderStatus;
                        onUpdateStatus(viewingOrder.id, newSt);
                        setViewingOrder({ ...viewingOrder, status: newSt });
                      }}
                      className="bg-white border border-gray-300 rounded px-2 py-0.5 font-bold cursor-pointer"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Items */}
                <div>
                  <span className="font-bold text-gray-500 block mb-1.5">المنتجات:</span>
                  <div className="border border-gray-200 rounded-lg divide-y divide-gray-100">
                    {viewingOrder.items.map((item, idx) => (
                      <div key={idx} className="p-2.5 flex items-center justify-between">
                        <div>
                          <p className="font-bold">{item.name}</p>
                          <p className="text-gray-400">{item.type} ({item.quantity} قطعة)</p>
                        </div>
                        <p className="font-bold text-brio-orange">
                          {(item.price * item.quantity).toFixed(2)} جنيه
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
                <button
                  onClick={handleCopyInvoice}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-bold text-brio-green-dark hover:bg-gray-100 cursor-pointer"
                >
                  {copiedInvoice ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-gray-500" />}
                  <span>{copiedInvoice ? "تم النسخ" : "نسخ الفاتورة"}</span>
                </button>
                <div className="font-bold text-sm text-brio-orange">
                  الإجمالي: {viewingOrder.totalAmount.toFixed(2)} جنيه
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {orderToDelete && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOrderToDelete(null)}
              className="absolute inset-0 bg-black/40"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white rounded-xl p-5 w-full max-w-sm border border-gray-300 text-brio-green-dark z-10"
              dir="rtl"
            >
              <h3 className="font-bold text-base mb-2 text-rose-600">تأكيد حذف الطلب</h3>
              <p className="text-xs text-gray-600 mb-4">
                هل أنت متأكد من رغبتك في حذف الطلب رقم <span className="font-bold text-brio-green-dark">{orderToDelete.id}</span> للعميل <span className="font-bold text-brio-green-dark">{orderToDelete.customerName}</span>؟ لا يمكن التراجع عن هذا الإجراء.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setOrderToDelete(null)}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  onClick={() => {
                    onDeleteOrder(orderToDelete.id);
                    setOrderToDelete(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
                >
                  حذف الطلب
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
