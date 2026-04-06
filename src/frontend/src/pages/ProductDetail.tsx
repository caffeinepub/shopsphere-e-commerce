import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Minus, Plus, ShoppingCart, Star } from "lucide-react";
import React, { useEffect, useState } from "react";
import ShopBadge from "../components/shop/ShopBadge";
import ShopButton from "../components/shop/ShopButton";
import Spinner from "../components/shop/Spinner";
import { createActorWithConfig } from "../config";
import { useCart } from "../contexts/CartContext";
import { useToast } from "../contexts/ToastContext";
import type { Product } from "../types";
import { getProductImage } from "../utils/productImages";

export default function ProductDetail() {
  const { id } = useParams({ strict: false }) as { id: string };
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      if (!id) return;
      try {
        const actor = await createActorWithConfig();
        const p = await actor.getProduct(BigInt(id));
        setProduct(p ?? null);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div
        className="flex min-h-[60vh] items-center justify-center"
        data-ocid="product-detail.loading_state"
      >
        <Spinner size="lg" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <p className="text-gray-500 text-lg">Product not found.</p>
        <Link to="/products" className="text-indigo-600 hover:underline">
          Browse all products
        </Link>
      </div>
    );
  }

  const stock = Number(product.stock);
  const outOfStock = stock === 0;
  const imgSrc = getProductImage(product.name, product.imageUrl);

  const handleAddToCart = () => {
    addToCart(product, qty);
    showToast(`"${product.name}" added to cart!`, "success");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-indigo-600 mb-8 transition-colors"
        data-ocid="product-detail.back.link"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Products
      </Link>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center aspect-square">
          <img
            src={imgSrc}
            alt={product.name}
            className="max-h-full max-w-full object-contain p-8"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                `https://placehold.co/400x400/e9e8ff/4f46e5?text=${encodeURIComponent(product.name)}`;
            }}
          />
        </div>
        <div className="flex flex-col">
          <ShopBadge variant="indigo" className="mb-3 self-start">
            {product.category}
          </ShopBadge>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {product.name}
          </h1>
          <div className="flex items-center gap-1 mb-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i <= 4
                    ? "fill-yellow-400 text-yellow-400"
                    : "fill-gray-200 text-gray-200"
                }`}
              />
            ))}
            <span className="text-sm text-gray-500 ml-2">
              4.5 (128 reviews)
            </span>
          </div>
          <p className="text-4xl font-bold text-gray-900 mb-6">
            ₹{product.price.toLocaleString("en-IN")}
          </p>
          <p className="text-gray-600 leading-relaxed mb-6">
            {product.description}
          </p>
          <div className="flex items-center gap-2 mb-6">
            {outOfStock ? (
              <ShopBadge variant="red">Out of Stock</ShopBadge>
            ) : (
              <ShopBadge variant="green">
                In Stock ({stock} available)
              </ShopBadge>
            )}
          </div>
          {!outOfStock && (
            <div className="flex items-center gap-3 mb-6">
              <span className="text-sm font-medium text-gray-700">
                Quantity:
              </span>
              <div className="flex items-center gap-2 rounded-lg border border-gray-200 p-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  data-ocid="product-detail.qty.decrease.button"
                  className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-gray-100 transition"
                >
                  <Minus className="h-3.5 w-3.5 text-gray-600" />
                </button>
                <span className="w-8 text-center text-sm font-semibold">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(stock, q + 1))}
                  data-ocid="product-detail.qty.increase.button"
                  className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-gray-100 transition"
                >
                  <Plus className="h-3.5 w-3.5 text-gray-600" />
                </button>
              </div>
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3">
            <ShopButton
              size="lg"
              onClick={handleAddToCart}
              disabled={outOfStock}
              className="flex-1"
              data-ocid="product-detail.add_to_cart.primary_button"
            >
              <ShoppingCart className="h-4 w-4" /> Add to Cart
            </ShopButton>
            <ShopButton
              size="lg"
              variant="secondary"
              onClick={() => {
                handleAddToCart();
                navigate({ to: "/cart" });
              }}
              disabled={outOfStock}
              data-ocid="product-detail.buy_now.secondary_button"
            >
              Buy Now
            </ShopButton>
          </div>
        </div>
      </div>
    </div>
  );
}
