import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle,
  Package,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import ShopButton from "../components/shop/ShopButton";

interface LastPayment {
  paymentMethod: string;
  transactionRef: string;
  amount: number;
}

export default function OrderConfirmation() {
  const { orderId } = useParams({ strict: false }) as { orderId: string };
  const [payment, setPayment] = useState<LastPayment | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("lastPayment");
      if (raw) {
        setPayment(JSON.parse(raw));
        localStorage.removeItem("lastPayment");
      }
    } catch {
      localStorage.removeItem("lastPayment");
    }
  }, []);

  return (
    <div className="mx-auto max-w-lg px-4 py-16 space-y-6">
      {/* Order Confirmed Card */}
      <div
        className="rounded-3xl bg-green-50 border border-green-100 p-12 text-center"
        data-ocid="order-confirm.card"
      >
        <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-10 w-10 text-green-500" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          Order Confirmed!
        </h1>
        <p className="text-gray-500 mb-2">
          Thank you for your purchase. Your order has been placed successfully.
        </p>
        {orderId && (
          <div className="rounded-xl bg-white border border-green-100 px-4 py-3 mt-4 mb-6 inline-flex items-center gap-2">
            <Package className="h-4 w-4 text-indigo-500" />
            <span className="text-sm text-gray-600">
              Order ID: <strong className="text-gray-900">#{orderId}</strong>
            </span>
          </div>
        )}
        <p className="text-sm text-gray-500 mb-8">
          We&apos;ll send you tracking information once your order ships.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/dashboard">
            <ShopButton
              variant="outline"
              data-ocid="order-confirm.dashboard.button"
            >
              View My Orders
            </ShopButton>
          </Link>
          <Link to="/products">
            <ShopButton data-ocid="order-confirm.continue.primary_button">
              Continue Shopping <ArrowRight className="h-4 w-4" />
            </ShopButton>
          </Link>
        </div>
      </div>

      {/* Payment Receipt Card */}
      {payment && (
        <div
          className="rounded-3xl border border-indigo-100 bg-white p-8 shadow-sm"
          data-ocid="order-confirm.receipt.card"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-xl bg-indigo-100 flex items-center justify-center">
              <Receipt className="h-5 w-5 text-indigo-600" />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Payment Receipt</h2>
            <span
              className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700"
              data-ocid="order-confirm.payment.success_state"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Payment Successful
            </span>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <span className="text-sm text-gray-500">Transaction ID</span>
              <span className="text-sm font-mono font-semibold text-gray-900">
                {payment.transactionRef}
              </span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <span className="text-sm text-gray-500">Payment Method</span>
              <span className="text-sm font-medium text-gray-900">
                {payment.paymentMethod}
              </span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <span className="text-sm text-gray-500">Amount Paid</span>
              <span className="text-base font-bold text-indigo-700">
                ₹
                {payment.amount.toLocaleString("en-IN", {
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-sm text-gray-500">Date & Time</span>
              <span className="text-sm text-gray-700">
                {new Date().toLocaleString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-indigo-50 border border-indigo-100 px-4 py-3 text-center">
            <p className="text-xs text-indigo-600">
              This is a simulated payment confirmation. No real transaction was
              processed.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
