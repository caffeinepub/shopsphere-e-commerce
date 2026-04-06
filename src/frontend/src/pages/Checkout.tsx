import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "@tanstack/react-router";
import {
  CheckCircle,
  CreditCard,
  Lock,
  RefreshCw,
  Smartphone,
} from "lucide-react";
import type React from "react";
import { useRef, useState } from "react";
import ShopButton from "../components/shop/ShopButton";
import ShopInput from "../components/shop/ShopInput";
import { createActorWithConfig } from "../config";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { useToast } from "../contexts/ToastContext";

interface FormData {
  name: string;
  address: string;
  city: string;
  pincode: string;
}

interface CardData {
  cardNumber: string;
  expiry: string;
  cvv: string;
}

type PaymentMethod = "card" | "upi";
type CheckoutStep = "form" | "otp";

const DEMO_OTP = "123456";

function formatCardNumber(val: string): string {
  const digits = val.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

function formatExpiry(val: string): string {
  const digits = val.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState<FormData>({
    name: user?.name ?? "",
    address: "",
    city: "",
    pincode: "",
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [card, setCard] = useState<CardData>({
    cardNumber: "",
    expiry: "",
    cvv: "",
  });
  const [cardErrors, setCardErrors] = useState<Partial<CardData>>({});
  const [upiId, setUpiId] = useState("");
  const [upiError, setUpiError] = useState("");

  const [step, setStep] = useState<CheckoutStep>("form");
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const otpInputRef = useRef<HTMLInputElement>(null);

  const tax = cartTotal * 0.1;
  const total = cartTotal + tax;

  const updateForm =
    (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
      if (errors[field]) setErrors((err) => ({ ...err, [field]: undefined }));
    };

  const validateShipping = (): boolean => {
    const errs: Partial<FormData> = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.address.trim()) errs.address = "Address is required";
    if (!form.city.trim()) errs.city = "City is required";
    if (!/^\d{6}$/.test(form.pincode.trim()))
      errs.pincode = "Enter a valid 6-digit PIN code";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validatePayment = (): boolean => {
    if (paymentMethod === "card") {
      const errs: Partial<CardData> = {};
      const digits = card.cardNumber.replace(/\s/g, "");
      if (digits.length < 16)
        errs.cardNumber = "Enter a valid 16-digit card number";
      if (!/^\d{2}\/\d{2}$/.test(card.expiry))
        errs.expiry = "Enter expiry as MM/YY";
      if (!/^\d{3}$/.test(card.cvv)) errs.cvv = "Enter a 3-digit CVV";
      setCardErrors(errs);
      return Object.keys(errs).length === 0;
    }
    if (!upiId.trim() || !upiId.includes("@")) {
      setUpiError("Enter a valid UPI ID (e.g. name@upi)");
      return false;
    }
    setUpiError("");
    return true;
  };

  const handlePayNow = (e: React.FormEvent) => {
    e.preventDefault();
    const shippingOk = validateShipping();
    const paymentOk = validatePayment();
    if (!shippingOk || !paymentOk) return;
    setStep("otp");
    setOtp("");
    setOtpError("");
    setTimeout(() => otpInputRef.current?.focus(), 100);
  };

  const handleVerifyAndPay = async () => {
    if (otp !== DEMO_OTP) {
      setOtpError("Invalid OTP. Please try again.");
      return;
    }
    if (!user) return;
    setIsVerifying(true);
    try {
      const actor = await createActorWithConfig();
      const items = cart.map((i) => ({
        productId: i.product.id,
        quantity: BigInt(i.quantity),
        price: i.product.price,
      }));
      const result = await actor.placeOrder(BigInt(user.id), items, form);
      if (result.__kind__ === "ok") {
        const transactionRef = `TXN${Date.now()}`;
        localStorage.setItem(
          "lastPayment",
          JSON.stringify({
            paymentMethod:
              paymentMethod === "card" ? "Credit/Debit Card" : "UPI",
            transactionRef,
            amount: total,
          }),
        );
        clearCart();
        showToast("Payment successful! Order placed.", "success");
        navigate({
          to: "/order-confirmation/$orderId",
          params: { orderId: result.ok.toString() },
        });
      } else {
        showToast(result.err, "error");
      }
    } catch {
      showToast("Failed to place order. Please try again.", "error");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendOtp = () => {
    setOtp("");
    setOtpError("");
    showToast("OTP resent to your registered mobile number.", "success");
    setTimeout(() => otpInputRef.current?.focus(), 100);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left: Shipping + Payment */}
        <div className="space-y-6">
          {/* Shipping Information */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-indigo-600" /> Shipping
              Information
            </h2>
            <form
              id="checkout-form"
              onSubmit={handlePayNow}
              className="space-y-4"
              data-ocid="checkout.form"
            >
              <ShopInput
                label="Full Name"
                value={form.name}
                onChange={updateForm("name")}
                error={errors.name}
                placeholder="John Doe"
                data-ocid="checkout.name.input"
              />
              <ShopInput
                label="Street Address"
                value={form.address}
                onChange={updateForm("address")}
                error={errors.address}
                placeholder="123 Main St"
                data-ocid="checkout.address.input"
              />
              <div className="grid grid-cols-2 gap-4">
                <ShopInput
                  label="City"
                  value={form.city}
                  onChange={updateForm("city")}
                  error={errors.city}
                  placeholder="Mumbai"
                  data-ocid="checkout.city.input"
                />
                <ShopInput
                  label="PIN Code"
                  value={form.pincode}
                  onChange={updateForm("pincode")}
                  error={errors.pincode}
                  placeholder="400001"
                  maxLength={6}
                  data-ocid="checkout.pincode.input"
                />
              </div>
            </form>
          </div>

          {/* Payment Method */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
              <Lock className="h-5 w-5 text-indigo-600" /> Payment Method
            </h2>

            <Tabs
              value={paymentMethod}
              onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}
            >
              <TabsList
                className="w-full mb-5"
                data-ocid="checkout.payment.tab"
              >
                <TabsTrigger
                  value="card"
                  className="flex-1 flex items-center gap-1.5"
                >
                  <CreditCard className="h-4 w-4" /> Credit/Debit Card
                </TabsTrigger>
                <TabsTrigger
                  value="upi"
                  className="flex-1 flex items-center gap-1.5"
                >
                  <Smartphone className="h-4 w-4" /> UPI
                </TabsTrigger>
              </TabsList>

              <TabsContent value="card" className="space-y-4">
                <ShopInput
                  label="Card Number"
                  value={card.cardNumber}
                  onChange={(e) => {
                    setCard((c) => ({
                      ...c,
                      cardNumber: formatCardNumber(e.target.value),
                    }));
                    if (cardErrors.cardNumber)
                      setCardErrors((err) => ({
                        ...err,
                        cardNumber: undefined,
                      }));
                  }}
                  error={cardErrors.cardNumber}
                  placeholder="4242 4242 4242 4242"
                  maxLength={19}
                  inputMode="numeric"
                  data-ocid="checkout.card_number.input"
                />
                <div className="grid grid-cols-2 gap-4">
                  <ShopInput
                    label="Expiry (MM/YY)"
                    value={card.expiry}
                    onChange={(e) => {
                      setCard((c) => ({
                        ...c,
                        expiry: formatExpiry(e.target.value),
                      }));
                      if (cardErrors.expiry)
                        setCardErrors((err) => ({ ...err, expiry: undefined }));
                    }}
                    error={cardErrors.expiry}
                    placeholder="MM/YY"
                    maxLength={5}
                    inputMode="numeric"
                    data-ocid="checkout.expiry.input"
                  />
                  <ShopInput
                    label="CVV"
                    value={card.cvv}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 3);
                      setCard((c) => ({ ...c, cvv: val }));
                      if (cardErrors.cvv)
                        setCardErrors((err) => ({ ...err, cvv: undefined }));
                    }}
                    error={cardErrors.cvv}
                    placeholder="123"
                    maxLength={3}
                    type="password"
                    inputMode="numeric"
                    data-ocid="checkout.cvv.input"
                  />
                </div>
                <p className="text-xs text-indigo-500">
                  * Demo mode – use any values
                </p>
              </TabsContent>

              <TabsContent value="upi" className="space-y-4">
                <ShopInput
                  label="UPI ID"
                  value={upiId}
                  onChange={(e) => {
                    setUpiId(e.target.value);
                    if (upiError) setUpiError("");
                  }}
                  error={upiError}
                  placeholder="yourname@upi"
                  data-ocid="checkout.upi.input"
                />
                <p className="text-xs text-indigo-500">
                  * Demo mode – use any UPI ID
                </p>
              </TabsContent>
            </Tabs>

            {/* OTP Verification Step */}
            {step === "otp" && (
              <div
                className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50 p-6 text-center"
                data-ocid="checkout.otp.panel"
              >
                <div className="flex items-center justify-center gap-2 mb-2">
                  <CheckCircle className="h-5 w-5 text-indigo-500" />
                  <span className="font-semibold text-indigo-700 text-sm">
                    OTP sent to your registered mobile number
                  </span>
                </div>
                <p className="text-xs text-gray-500 mb-5">
                  Please enter the 6-digit OTP to complete your payment.
                </p>
                <div className="max-w-xs mx-auto space-y-2">
                  <label
                    htmlFor="otp-input"
                    className="block text-sm font-medium text-gray-700 text-left"
                  >
                    Enter OTP
                  </label>
                  <input
                    id="otp-input"
                    ref={otpInputRef}
                    type="text"
                    value={otp}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                      setOtp(val);
                      if (otpError) setOtpError("");
                    }}
                    placeholder="------"
                    maxLength={6}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    className={`w-full rounded-lg border ${
                      otpError
                        ? "border-red-400 focus:ring-red-100"
                        : "border-gray-200 focus:ring-indigo-100"
                    } bg-white px-3.5 py-3 text-center text-2xl tracking-widest font-mono text-gray-900 placeholder-gray-300 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2`}
                    data-ocid="checkout.otp.input"
                  />
                  {otpError && (
                    <p
                      className="text-xs text-red-500 text-left"
                      data-ocid="checkout.otp.error_state"
                    >
                      {otpError}
                    </p>
                  )}
                  <p className="text-xs text-indigo-400 pt-1">
                    Demo OTP:{" "}
                    <strong className="text-indigo-600 select-all">
                      {DEMO_OTP}
                    </strong>
                  </p>
                </div>
                <ShopButton
                  type="button"
                  size="lg"
                  className="w-full mt-5"
                  isLoading={isVerifying}
                  onClick={handleVerifyAndPay}
                  data-ocid="checkout.verify.submit_button"
                >
                  <Lock className="h-4 w-4" /> Verify &amp; Pay — ₹
                  {total.toLocaleString("en-IN")}
                </ShopButton>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  className="mt-3 inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 underline underline-offset-2 transition-colors"
                  data-ocid="checkout.resend_otp.button"
                >
                  <RefreshCw className="h-3 w-3" /> Resend OTP
                </button>
              </div>
            )}

            {step === "form" && (
              <ShopButton
                type="submit"
                form="checkout-form"
                size="lg"
                className="w-full mt-6"
                data-ocid="checkout.pay.submit_button"
              >
                <Lock className="h-4 w-4" /> Pay Now — ₹
                {total.toLocaleString("en-IN")}
              </ShopButton>
            )}
          </div>
        </div>

        {/* Right: Order Summary */}
        <div>
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-5">
              Order Summary
            </h2>
            <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
              {cart.map((item) => (
                <div
                  key={item.product.id.toString()}
                  className="flex items-center gap-3"
                >
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="h-12 w-12 rounded-lg object-contain bg-gray-50 p-1"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-gray-500">x{item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">
                    ₹
                    {(item.product.price * item.quantity).toLocaleString(
                      "en-IN",
                    )}
                  </p>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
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
              <div className="flex justify-between font-bold text-gray-900 text-base pt-2 border-t border-gray-100">
                <span>Total</span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
