import type React from "react";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "indigo" | "green" | "yellow" | "red" | "gray";
  className?: string;
}

const variants = {
  indigo: "bg-indigo-100 text-indigo-700",
  green: "bg-green-50 text-green-700",
  yellow: "bg-yellow-50 text-yellow-700",
  red: "bg-red-50 text-red-600",
  gray: "bg-gray-100 text-gray-600",
};

export default function ShopBadge({
  children,
  variant = "indigo",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
