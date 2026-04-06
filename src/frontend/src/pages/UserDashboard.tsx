import { Calendar, Package, ShoppingBag, User as UserIcon } from "lucide-react";
import React, { useEffect, useState } from "react";
import ShopBadge from "../components/shop/ShopBadge";
import Spinner from "../components/shop/Spinner";
import { createActorWithConfig } from "../config";
import { useAuth } from "../contexts/AuthContext";
import type { Order } from "../types";

function statusVariant(status: string): "green" | "yellow" | "red" | "gray" {
  if (status === "delivered") return "green";
  if (status === "processing" || status === "pending") return "yellow";
  if (status === "cancelled") return "red";
  return "gray";
}

function formatDate(nanoseconds: bigint): string {
  const ms = Number(nanoseconds) / 1_000_000;
  return new Date(ms).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function UserDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function load() {
      try {
        const actor = await createActorWithConfig();
        const result = await actor.getUserOrders(BigInt(user!.id));
        setOrders(result);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Dashboard</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        <div className="lg:col-span-1 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="h-16 w-16 rounded-2xl bg-indigo-100 flex items-center justify-center mb-4">
            <UserIcon className="h-8 w-8 text-indigo-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">{user?.name}</h2>
          <p className="text-sm text-gray-500 mb-3">{user?.email}</p>
          <ShopBadge variant={user?.role === "admin" ? "indigo" : "gray"}>
            {user?.role}
          </ShopBadge>
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <ShoppingBag className="h-4 w-4 text-gray-400" />
              <span>{orders.length} total orders</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              label: "Total Orders",
              value: orders.length,
              icon: <Package className="h-5 w-5" />,
              color: "bg-blue-50 text-blue-600",
            },
            {
              label: "Total Spent",
              value: `₹${orders.reduce((s, o) => s + o.totalPrice, 0).toLocaleString("en-IN")}`,
              icon: <ShoppingBag className="h-5 w-5" />,
              color: "bg-indigo-50 text-indigo-600",
            },
            {
              label: "Delivered",
              value: orders.filter((o) => o.status === "delivered").length,
              icon: <Package className="h-5 w-5" />,
              color: "bg-green-50 text-green-600",
            },
            {
              label: "Processing",
              value: orders.filter(
                (o) => o.status !== "delivered" && o.status !== "cancelled",
              ).length,
              icon: <Calendar className="h-5 w-5" />,
              color: "bg-yellow-50 text-yellow-600",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div
                className={`h-10 w-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}
              >
                {stat.icon}
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Order History</h2>
        </div>
        {loading ? (
          <div
            className="flex justify-center py-12"
            data-ocid="dashboard.loading_state"
          >
            <Spinner size="lg" />
          </div>
        ) : orders.length === 0 ? (
          <div
            className="text-center py-12 text-gray-400"
            data-ocid="dashboard.orders.empty_state"
          >
            No orders yet. Start shopping!
          </div>
        ) : (
          <div
            className="divide-y divide-gray-100"
            data-ocid="dashboard.orders.list"
          >
            {orders.map((order, index) => (
              <div
                key={order.id.toString()}
                data-ocid={`dashboard.order.item.${index + 1}`}
                className="px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">
                      Order #{order.id.toString()}
                    </p>
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                      <Calendar className="h-3.5 w-3.5" />{" "}
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">
                      ₹{order.totalPrice.toLocaleString("en-IN")}
                    </p>
                    <p className="text-xs text-gray-500">
                      {order.items.length} items
                    </p>
                  </div>
                  <ShopBadge
                    variant={statusVariant(order.status)}
                    className="capitalize"
                  >
                    {order.status}
                  </ShopBadge>
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  Ship to: {order.shippingAddress.name},{" "}
                  {order.shippingAddress.city}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
