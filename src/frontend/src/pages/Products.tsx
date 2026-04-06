import { useNavigate, useSearch } from "@tanstack/react-router";
import { Search, SlidersHorizontal } from "lucide-react";
import React, { useEffect, useState } from "react";
import ProductGrid from "../components/products/ProductGrid";
import Spinner from "../components/shop/Spinner";
import { createActorWithConfig } from "../config";
import type { Product } from "../types";

const CATEGORIES = [
  "All",
  "Electronics",
  "Fashion",
  "Accessories",
  "Home & Living",
];

export default function Products() {
  const search = useSearch({ strict: false }) as {
    search?: string;
    category?: string;
  };
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(search.search ?? "");
  const [category, setCategory] = useState(search.category ?? "All");

  useEffect(() => {
    async function load() {
      try {
        const actor = await createActorWithConfig();
        const prods = await actor.getProducts();
        setProducts(prods);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    const params: Record<string, string> = {};
    if (searchQuery) params.search = searchQuery;
    if (category !== "All") params.category = category;
    navigate({ to: "/products", search: params, replace: true });
  }, [searchQuery, category, navigate]);

  const filtered = products.filter((p) => {
    const matchCat = category === "All" || p.category === category;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">All Products</h1>
        <p className="text-gray-500">{filtered.length} products found</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            data-ocid="products.search_input"
            className="w-full rounded-full border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <SlidersHorizontal className="h-4 w-4 text-gray-400 flex-shrink-0" />
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setCategory(cat)}
              data-ocid={`products.filter.${cat.toLowerCase().replace(/[^a-z0-9]/g, "-")}.tab`}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                category === cat
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div
          className="flex justify-center py-20"
          data-ocid="products.loading_state"
        >
          <Spinner size="lg" />
        </div>
      ) : (
        <ProductGrid products={filtered} />
      )}
    </div>
  );
}
