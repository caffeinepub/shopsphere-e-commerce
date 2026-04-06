import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Shield, Truck, Zap } from "lucide-react";
import React, { useEffect, useState } from "react";
import ProductGrid from "../components/products/ProductGrid";
import ShopButton from "../components/shop/ShopButton";
import Spinner from "../components/shop/Spinner";
import { createActorWithConfig } from "../config";
import type { Product } from "../types";

const features = [
  {
    icon: <Truck className="h-5 w-5" />,
    title: "Free Shipping",
    desc: "On orders over ₹2,000",
  },
  {
    icon: <Shield className="h-5 w-5" />,
    title: "Secure Payment",
    desc: "100% secure transactions",
  },
  {
    icon: <Zap className="h-5 w-5" />,
    title: "Fast Delivery",
    desc: "2-3 business days",
  },
];

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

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

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="rounded-3xl bg-gradient-to-br from-indigo-50 via-violet-50 to-blue-50 px-8 py-14 md:px-16 md:py-20">
            <div className="flex flex-col md:flex-row items-center gap-10">
              <div className="flex-1 text-center md:text-left">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 mb-4">
                  ✦ New Collection 2025
                </span>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-4">
                  Elevate Your Style.
                  <br />
                  <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                    Discover Premium
                  </span>
                  <br />
                  Collections.
                </h1>
                <p className="text-lg text-gray-500 mb-8 max-w-md">
                  Shop the finest electronics, fashion, accessories, and home
                  essentials curated for modern living.
                </p>
                <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                  <ShopButton
                    size="lg"
                    onClick={() => navigate({ to: "/products" })}
                    data-ocid="home.shop.primary_button"
                  >
                    Shop Now <ArrowRight className="h-4 w-4" />
                  </ShopButton>
                  <ShopButton
                    size="lg"
                    variant="outline"
                    onClick={() =>
                      navigate({
                        to: "/products",
                        search: { category: "Electronics" },
                      })
                    }
                    data-ocid="home.electronics.secondary_button"
                  >
                    View Electronics
                  </ShopButton>
                </div>
              </div>
              <div className="flex-1 flex justify-center">
                <div className="rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden bg-gradient-to-br from-indigo-100 to-violet-100 aspect-[5/4] flex items-center justify-center">
                  <div className="text-center p-8">
                    <div className="text-6xl mb-4">🛍️</div>
                    <p className="text-2xl font-bold text-indigo-700">
                      ShopSphere
                    </p>
                    <p className="text-indigo-500 text-sm mt-1">
                      Premium Collections
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-b border-gray-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="flex items-center gap-3 p-4 rounded-xl bg-gray-50"
              >
                <div className="h-10 w-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 flex-shrink-0">
                  {f.icon}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">
                    {f.title}
                  </p>
                  <p className="text-gray-500 text-xs">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Featured Products
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Handpicked selections for you
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            data-ocid="home.view_all.link"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" />
          </div>
        ) : (
          <ProductGrid products={products.slice(0, 8)} />
        )}
      </section>

      {/* Categories */}
      <section className="bg-gray-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Shop by Category
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: "Electronics", emoji: "📱" },
              { name: "Fashion", emoji: "👗" },
              { name: "Accessories", emoji: "👜" },
              { name: "Home & Living", emoji: "🏠" },
            ].map((cat) => (
              <a
                key={cat.name}
                href={`/products?category=${encodeURIComponent(cat.name)}`}
                data-ocid={`home.category.${cat.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}.link`}
                className="group relative overflow-hidden rounded-2xl bg-white border border-gray-100 p-8 text-center shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
              >
                <div className="h-14 w-14 rounded-2xl bg-indigo-50 group-hover:bg-indigo-100 flex items-center justify-center mx-auto mb-3 transition-colors">
                  <span className="text-2xl">{cat.emoji}</span>
                </div>
                <p className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                  {cat.name}
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
