import { ProductType, OrderType } from "../types";
import sidrHoney from "../assets/images/product_sidr_honey_1785393136889.jpg";
import luxuryDates from "../assets/images/product_luxury_dates_1785393148598.jpg";
import blackseedHoney from "../assets/images/product_blackseed_honey_1785393161867.jpg";
import dateMolasses from "../assets/images/product_date_molasses_1785393175635.jpg";

import catHoney from "../assets/images/clear_category_honey_1785569387960.jpg";
import catDates from "../assets/images/clear_category_dates_1785569403117.jpg";
import catHoneyMix from "../assets/images/clear_category_wholesale_1785569417277.jpg";

export const INITIAL_PRODUCTS: ProductType[] = [
  {
    id: 1,
    name: "عسل سدر جبيلي فاخر",
    price: "٥٢٠٫٠٠ جنيه",
    image: sidrHoney,
    category: "عسل",
    badge: "الأكثر مبيعاً",
    description:
      "عسل سدر طبيعي جبيلي نقي ١٠٠٪ يستخرج من زهور السدر العطرية، غني بمضادات الأكسدة والمعادن لدعم المناعة والطاقة اليومية.",
    stock: 45,
  },
  {
    id: 2,
    name: "تمور سكري فاخرة محشوة",
    price: "٥٧٥٫٠٠ جنيه",
    image: luxuryDates,
    category: "تمور",
    badge: "جديد",
    description:
      "أفخر أنواع التمور السكرية والمدجول المختارة بعناية، محشوة باللوز والفسدق الطازج لتجربة طعم استثنائية صحية وغنية.",
    stock: 30,
  },
  {
    id: 3,
    name: "عسل زهور بالحبة السوداء",
    price: "٤٣٨٫٠٠ جنيه",
    image: blackseedHoney,
    category: "عسل",
    badge: "موصى به",
    description:
      "تركيبة طبيعية مميزة تجمع بين عسل الزهور الجبلي النقي وحبة البركة الطبيعية والمكسرات لتعزيز الحيوية والنشاط البدني.",
    stock: 120,
  },
  {
    id: 4,
    name: "عرض التمور والعسل (جملة)",
    price: "٤٧٩٥٫٠٠ جنيه",
    image: dateMolasses,
    category: "جملة",
    badge: "عرض جملة",
    description:
      "كرتونة عبوات عسل وتمور طبيعية 100% بسعر الجملة للمتاجر والعائلات.",
    stock: 80,
  },
];

export const CATEGORIES = [
  { id: 1, name: "عسل", query: "عسل", image: catHoney, alt: "قسم العسل" },
  { id: 2, name: "تمور", query: "تمور", image: catDates, alt: "قسم التمور" },
  { id: 3, name: "جملة", query: "جملة", image: catHoneyMix, alt: "قسم الجملة" },
];

export const INITIAL_ORDERS: OrderType[] = [
  {
    id: "FO-102485",
    customerName: "أحمد محمود",
    phone: "01012345678",
    city: "القاهرة",
    address: "شارع التحرير، الدقي، شقة 4B",
    notes: "الاتصال قبل التوصيل بـ 30 دقيقة",
    items: [
      {
        productId: 1,
        name: "عسل سدر جبيلي فاخر",
        type: "اشتراك شهري",
        price: 416.0,
        quantity: 1,
        image: sidrHoney,
      },
      {
        productId: 4,
        name: "عرض التمور والعسل (جملة)",
        type: "شراء لمرة واحدة",
        price: 4795.0,
        quantity: 2,
        image: dateMolasses,
      },
    ],
    totalAmount: 10006.0,
    status: "جديد",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    paymentMethod: "الدفع عند الاستلام",
  },
  {
    id: "FO-102484",
    customerName: "سارة حسن",
    phone: "01287654321",
    city: "الأسكندرية",
    address: "طريق الكورنيش، جليم، عمارة الأمل",
    items: [
      {
        productId: 3,
        name: "عسل زهور بالحبة السوداء",
        type: "شراء لمرة واحدة",
        price: 438.0,
        quantity: 1,
        image: blackseedHoney,
      },
    ],
    totalAmount: 438.0,
    status: "قيد المعالجة",
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    paymentMethod: "الدفع عند الاستلام",
  },
  {
    id: "FO-102480",
    customerName: "محمد طارق",
    phone: "01122334455",
    city: "الجيزة",
    address: "شارع الهرم، الشيخ زايد",
    items: [
      {
        productId: 2,
        name: "تمور سكري فاخرة محشوة",
        type: "اشتراك شهري",
        price: 460.0,
        quantity: 2,
        image: luxuryDates,
      },
    ],
    totalAmount: 920.0,
    status: "تم الشحن",
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    paymentMethod: "الدفع عند الاستلام",
  },
  {
    id: "FO-102472",
    customerName: "منى علي",
    phone: "01599887766",
    city: "المنصورة",
    address: "شارع المشاية السفلية",
    items: [
      {
        productId: 1,
        name: "عسل سدر جبيلي فاخر",
        type: "شراء لمرة واحدة",
        price: 520.0,
        quantity: 1,
        image: sidrHoney,
      },
    ],
    totalAmount: 520.0,
    status: "مكتمل",
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    paymentMethod: "الدفع عند الاستلام",
  },
];

export const FOOTER_HELP_LINKS = ["فيسبوك", "انستغرام", "واتساب", "الشحن", "الدليل اليومي"];