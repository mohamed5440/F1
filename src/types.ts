export interface ProductType {
  id: number;
  name: string;
  price: string;
  stock?: number;
  image: string;
  category?: string;
  description?: string;
  badge?: string;
}

export interface CartItem {
  id: number;
  productId: number;
  name: string;
  type: string;
  price: number;
  quantity: number;
  image: string;
}

export interface CategoryType {
  id: number;
  name: string;
  query?: string;
  image: string;
  alt?: string;
  description?: string;
}

export interface OrderItem {
  productId: number;
  name: string;
  type: string;
  price: number;
  quantity: number;
  image: string;
}

export type OrderStatus = "جديد" | "قيد المعالجة" | "تم الشحن" | "مكتمل" | "ملغى";

export interface OrderType {
  id: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  notes?: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  paymentMethod: string;
}