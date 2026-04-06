export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface Product {
  id: bigint;
  name: string;
  description: string;
  stock: bigint;
  imageUrl: string;
  category: string;
  price: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  productId: bigint;
  quantity: bigint;
  price: number;
}

export interface ShippingAddress {
  name: string;
  address: string;
  city: string;
  pincode: string;
}

export interface Order {
  id: bigint;
  status: string;
  userId: bigint;
  createdAt: bigint;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  totalPrice: number;
}

export interface UserInfo {
  id: bigint;
  name: string;
  createdAt: bigint;
  role: string;
  email: string;
}

export type ToastType = "success" | "error" | "info" | "warning";

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}
