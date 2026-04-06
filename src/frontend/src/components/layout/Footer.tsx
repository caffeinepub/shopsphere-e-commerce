import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBag } from "lucide-react";
import React from "react";

export default function Footer() {
  const year = new Date().getFullYear();
  const utmUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;

  return (
    <footer className="bg-gray-50 border-t border-gray-100 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                <ShoppingBag className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900">
                ShopSphere
              </span>
            </Link>
            <p className="text-sm text-gray-500 max-w-xs">
              Premium shopping experience with curated products across
              Electronics, Clothing, Books, and Home.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Shop</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li>
                <Link
                  to="/products"
                  className="hover:text-indigo-600 transition-colors"
                >
                  All Products
                </Link>
              </li>
              <li>
                <a
                  href="/products?category=Electronics"
                  className="hover:text-indigo-600 transition-colors"
                >
                  Electronics
                </a>
              </li>
              <li>
                <a
                  href="/products?category=Clothing"
                  className="hover:text-indigo-600 transition-colors"
                >
                  Clothing
                </a>
              </li>
              <li>
                <a
                  href="/products?category=Books"
                  className="hover:text-indigo-600 transition-colors"
                >
                  Books
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">
              Account
            </h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li>
                <Link
                  to="/login"
                  className="hover:text-indigo-600 transition-colors"
                >
                  Login
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="hover:text-indigo-600 transition-colors"
                >
                  Register
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="hover:text-indigo-600 transition-colors"
                >
                  Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="hover:text-indigo-600 transition-colors"
                >
                  Cart
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-400">
          <span>© {year} ShopSphere. All rights reserved.</span>
          <span className="flex items-center gap-1">
            Built with{" "}
            <Heart className="h-3.5 w-3.5 text-red-400 fill-red-400" /> using{" "}
            <a
              href={utmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-400 hover:text-indigo-600 transition-colors"
            >
              caffeine.ai
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
