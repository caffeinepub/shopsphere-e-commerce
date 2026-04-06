import { Link, useNavigate } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import type React from "react";
import { useState } from "react";
import ShopButton from "../components/shop/ShopButton";
import ShopInput from "../components/shop/ShopInput";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    setError("");
    const err = await login(email, password);
    setLoading(false);
    if (err) {
      setError(err);
      showToast(err, "error");
    } else {
      showToast("Welcome back!", "success");
      navigate({ to: "/" });
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
            <ShoppingBag className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Welcome back</h1>
          <p className="text-gray-500 mt-1">
            Sign in to your ShopSphere account
          </p>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
          <form
            onSubmit={handleSubmit}
            className="space-y-4"
            data-ocid="login.form"
          >
            {error && (
              <div
                className="rounded-lg bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600"
                data-ocid="login.error_state"
              >
                {error}
              </div>
            )}
            <ShopInput
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              data-ocid="login.email.input"
            />
            <ShopInput
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              data-ocid="login.password.input"
            />
            <ShopButton
              type="submit"
              size="lg"
              className="w-full mt-2"
              isLoading={loading}
              data-ocid="login.submit_button"
            >
              Sign In
            </ShopButton>
          </form>
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-500">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                className="font-medium text-indigo-600 hover:underline"
                data-ocid="login.register.link"
              >
                Create one
              </Link>
            </p>
          </div>
          <div className="mt-4 rounded-lg bg-gray-50 px-4 py-3 text-xs text-gray-500">
            <strong>Admin demo:</strong> admin@shopsphere.com / admin123
          </div>
        </div>
      </div>
    </div>
  );
}
