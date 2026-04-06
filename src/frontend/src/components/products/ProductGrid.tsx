import React from "react";
import type { Product } from "../../types";
import ProductCard from "./ProductCard";

interface ProductGridProps {
  products: Product[];
}

export default function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="text-center py-20" data-ocid="product.empty_state">
        <p className="text-gray-400 text-lg">No products found.</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
      {products.map((p, i) => (
        <ProductCard key={p.id.toString()} product={p} index={i + 1} />
      ))}
    </div>
  );
}
