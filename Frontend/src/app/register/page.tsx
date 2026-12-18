"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "";
  const { login } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError("");
      setLoading(true);
      const { data } = await api.post("/users/register", { name, email, password });
      login(data);
      if (redirect && redirect.startsWith("/")) {
        router.push(redirect);
      } else {
        router.push("/products");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not create account");
    } finally {
      setLoading(false);
    }
  };

  const loginHref = redirect
    ? `/login?redirect=${encodeURIComponent(redirect)}`
    : "/login";

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-background">
      <div className="w-full max-w-md bg-white border border-outline-variant/40 rounded-xl p-8 md:p-10 shadow-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-3">
            <img src="/logo.png" alt="DropDash" className="h-9 w-auto object-contain" />
            <span className="font-headline-md text-2xl font-bold text-deep-navy tracking-tight">
              dropdash.in
            </span>
          </Link>
          <p className="text-sm text-on-surface-variant">
            Create an account. Digital products are delivered to this email address.
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3 bg-red-50 border border-red-200 text-error rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSignUp} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-xs font-semibold text-deep-navy mb-1.5">
              Full Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full px-3.5 py-2.5 border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-deep-navy"
              required
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-deep-navy mb-1.5">
              Email Address (for delivery)
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-deep-navy"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-semibold text-deep-navy mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-3.5 py-2.5 pr-10 border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-deep-navy"
                required
              />
              <button
                type="button"
                aria-label="Toggle password visibility"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-deep-navy"
              >
                {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 rounded-lg bg-deep-navy text-white text-sm font-semibold hover:bg-deep-navy/90 transition-colors disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-on-surface-variant">
          Already have an account?{" "}
          <Link href={loginHref} className="font-semibold text-deep-navy hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm text-outline">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
