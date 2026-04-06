import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import React from "react";
import ShopButton from "../components/shop/ShopButton";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { useToast } from "../contexts/ToastContext";

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) {
      showToast("Please login to checkout.", "info");
      navigate({ to: "/login" });
      return;
    }
    navigate({ to: "/checkout" });
  };

  if (cart.length === 0) {
    return (
      <div
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center"
        data-ocid="cart.empty_state"
      >
        <div className="h-24 w-24 rounded-full bg-indigo-50 flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="h-10 w-10 text-indigo-300" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Your cart is empty
        </h2>
        <p className="text-gray-500 mb-8">Add some products to get started!</p>
        <Link to="/products">
          <ShopButton size="lg" data-ocid="cart.browse.primary_button">
            Browse Products
          </ShopButton>
        </Link>
      </div>
    );
  }

  const tax = cartTotal * 0.1;
  const total = cartTotal + tax;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        Shopping Cart ({cart.length} items)
      </h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4" data-ocid="cart.list">
          {cart.map((item, index) => (
            <div
              key={item.product.id.toString()}
              data-ocid={`cart.item.${index + 1}`}
              className="flex gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
            >
              <img
                src={item.product.imageUrl}
                alt={item.product.name}
                className="h-24 w-24 rounded-xl object-contain bg-gray-50 p-2 flex-shrink-0"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://placehold.co/96x96/e9e8ff/4f46e5?text=P";
                }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-indigo-500 font-medium mb-0.5">
                  {item.product.category}
                </p>
                <h3 className="font-semibold text-gray-900 truncate mb-1">
                  {item.product.name}
                </h3>
                <p className="text-lg font-bold text-gray-900">
                  ₹{item.product.price.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="flex flex-col items-end justify-between">
                <button
                  type="button"
                  onClick={() => removeFromCart(item.product.id)}
                  data-ocid={`cart.delete_button.${index + 1}`}
                  className="text-gray-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-2 rounded-lg border border-gray-200 p-1">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity - 1)
                    }
                    className="h-7 w-7 flex items-center justify-center rounded-md hover:bg-gray-100"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-6 text-center text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(
                        item.product.id,
                        Math.min(item.quantity + 1, Number(item.product.stock)),
                      )
                    }
                    className="h-7 w-7 flex items-center justify-center rounded-md hover:bg-gray-100"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
                <p className="text-sm font-semibold text-gray-700">
                  ₹
                  {(item.product.price * item.quantity).toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm h-fit sticky top-24">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Order Summary
          </h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{cartTotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span className="text-green-600">Free</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Tax (10%)</span>
              <span>₹{tax.toLocaleString("en-IN")}</span>
            </div>
            <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-gray-900 text-base">
              <span>Total</span>
              <span>₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>
          <ShopButton
            size="lg"
            className="w-full mt-6"
            onClick={handleCheckout}
            data-ocid="cart.checkout.primary_button"
          >
            Proceed to Checkout <ArrowRight className="h-4 w-4" />
          </ShopButton>
          <Link
            to="/products"
            className="block text-center text-sm text-indigo-600 hover:underline mt-3"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
