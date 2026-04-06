import type React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { CartItem, Product } from "../types";

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: bigint) => void;
  updateQuantity: (productId: bigint, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const STORAGE_KEY = "shopsphere_cart";

function serializeCart(cart: CartItem[]): string {
  return JSON.stringify(
    cart.map((item) => ({
      ...item,
      product: {
        ...item.product,
        id: item.product.id.toString(),
        stock: item.product.stock.toString(),
      },
    })),
  );
}

type SerializedProduct = {
  id: string;
  stock: string;
  name: string;
  description: string;
  imageUrl: string;
  category: string;
  price: number;
};

type SerializedCartItem = {
  quantity: number;
  product: SerializedProduct;
};

function deserializeCart(data: string): CartItem[] {
  try {
    const parsed: SerializedCartItem[] = JSON.parse(data);
    return parsed.map((item) => ({
      ...item,
      product: {
        ...item.product,
        id: BigInt(item.product.id),
        stock: BigInt(item.product.stock),
      },
    }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setCart(deserializeCart(stored));
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, serializeCart(cart));
  }, [cart]);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? {
                ...i,
                quantity: Math.min(
                  i.quantity + quantity,
                  Number(product.stock),
                ),
              }
            : i,
        );
      }
      return [...prev, { product, quantity }];
    });
  }, []);

  const removeFromCart = useCallback((productId: bigint) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: bigint, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
    } else {
      setCart((prev) =>
        prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i)),
      );
    }
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotal = cart.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
