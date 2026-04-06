import { Link, useNavigate } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import type React from "react";
import { useState } from "react";
import ShopButton from "../components/shop/ShopButton";
import ShopInput from "../components/shop/ShopInput";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    setError("");
    const err = await register(name, email, password);
    setLoading(false);
    if (err) {
      setError(err);
      showToast(err, "error");
    } else {
      showToast("Account created! Welcome to ShopSphere.", "success");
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
          <h1 className="text-3xl font-bold text-gray-900">Create account</h1>
          <p className="text-gray-500 mt-1">Join ShopSphere today</p>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
          <form
            onSubmit={handleSubmit}
            className="space-y-4"
            data-ocid="register.form"
          >
            {error && (
              <div
                className="rounded-lg bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600"
                data-ocid="register.error_state"
              >
                {error}
              </div>
            )}
            <ShopInput
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              autoComplete="name"
              data-ocid="register.name.input"
            />
            <ShopInput
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              data-ocid="register.email.input"
            />
            <ShopInput
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
              data-ocid="register.password.input"
            />
            <ShopButton
              type="submit"
              size="lg"
              className="w-full mt-2"
              isLoading={loading}
              data-ocid="register.submit_button"
            >
              Create Account
            </ShopButton>
          </form>
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium text-indigo-600 hover:underline"
                data-ocid="register.login.link"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
