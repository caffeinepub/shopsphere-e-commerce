import { Link } from "@tanstack/react-router";
import { ShoppingCart, Star } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { useCart } from "../../contexts/CartContext";
import { useToast } from "../../contexts/ToastContext";
import type { Product } from "../../types";
import { getProductImage } from "../../utils/productImages";
import ShopBadge from "../shop/ShopBadge";
import ShopButton from "../shop/ShopButton";

interface ProductCardProps {
  product: Product;
  index: number;
}

export default function ProductCard({ product, index }: ProductCardProps) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [adding, setAdding] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (Number(product.stock) === 0) return;
    setAdding(true);
    addToCart(product);
    showToast(`"${product.name}" added to cart!`, "success");
    setTimeout(() => setAdding(false), 800);
  };

  const isNew = Number(product.stock) > 50;
  const outOfStock = Number(product.stock) === 0;
  const imgSrc = getProductImage(product.name, product.imageUrl);

  return (
    <Link
      to="/products/$id"
      params={{ id: product.id.toString() }}
      className="group block"
      data-ocid={`product.item.${index}`}
    >
      <div className="relative rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 overflow-hidden">
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
          {isNew && <ShopBadge variant="indigo">New</ShopBadge>}
          {outOfStock && <ShopBadge variant="red">Out of Stock</ShopBadge>}
        </div>
        <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
          <img
            src={imgSrc}
            alt={product.name}
            className="h-full w-full object-contain p-6 transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                `https://placehold.co/400x400/e9e8ff/4f46e5?text=${encodeURIComponent(product.name)}`;
            }}
          />
        </div>
        <div className="p-4">
          <p className="text-xs font-medium text-indigo-500 mb-1">
            {product.category}
          </p>
          <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 mb-2 min-h-[2.5rem]">
            {product.name}
          </h3>
          <div className="flex items-center gap-1 mb-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className={`h-3.5 w-3.5 ${
                  i <= 4
                    ? "fill-yellow-400 text-yellow-400"
                    : "fill-gray-200 text-gray-200"
                }`}
              />
            ))}
            <span className="text-xs text-gray-400 ml-1">(4.5)</span>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-lg font-bold text-gray-900">
              ₹{product.price.toLocaleString("en-IN")}
            </p>
            <ShopButton
              size="sm"
              onClick={handleAddToCart}
              disabled={outOfStock || adding}
              isLoading={adding}
              className="!rounded-full"
              data-ocid={`product.add.button.${index}`}
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              {adding ? "Added" : "Add"}
            </ShopButton>
          </div>
        </div>
      </div>
    </Link>
  );
}
