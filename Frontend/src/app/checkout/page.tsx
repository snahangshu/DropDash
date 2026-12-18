"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import api from "@/services/api";
import { CheckCircle2, Mail, ShieldCheck, ArrowRight, ShoppingBag } from "lucide-react";

interface PlacedOrder {
  _id: string;
  deliveryEmail: string;
  totalAmount: number;
  status: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { userInfo, isHydrated: authReady } = useAuth();
  const { items, subtotal, isHydrated: cartReady, clearCart } = useCart();

  const [paymentMethod, setPaymentMethod] = useState<"MANUAL" | "COD" | "RAZORPAY">("MANUAL");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);

  useEffect(() => {
    if (!authReady) return;
    if (!userInfo || !userInfo.email) {
      router.replace("/login?redirect=/checkout");
    }
  }, [authReady, userInfo, router]);

  const handlePlaceOrder = async () => {
    if (!userInfo?.email) {
      router.push("/login?redirect=/checkout");
      return;
    }
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      const { data } = await api.post("/orders", {
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        paymentMethod,
      });
      setPlacedOrder(data);
      clearCart();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!authReady || !cartReady || !userInfo) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 pt-28 px-4 flex justify-center">
          <p className="text-sm text-outline">Preparing checkout...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 pt-24 pb-20 px-4 md:px-8 max-w-4xl mx-auto w-full">
        {placedOrder ? (
          <section className="bg-white border border-outline-variant/40 rounded-xl p-8 md:p-10 text-center max-w-xl mx-auto">
            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-6 h-6 text-emerald-700" />
            </div>
            <h1 className="font-headline-lg text-2xl font-semibold text-deep-navy mb-2">
              Order Received
            </h1>
            <p className="text-sm text-on-surface-variant mb-6">
              Your order has been sent to our admin panel for review. Once accepted, your digital product will be delivered to{" "}
              <strong className="text-deep-navy">{placedOrder.deliveryEmail}</strong>.
            </p>

            <div className="bg-surface border border-outline-variant/30 rounded-lg p-4 text-left space-y-2 mb-6 text-sm">
              <div className="flex justify-between">
                <span className="text-outline">Order ID</span>
                <span className="font-mono text-xs text-deep-navy font-semibold">{placedOrder._id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-outline">Status</span>
                <span className="font-semibold text-amber-800">Pending Admin Acceptance</span>
              </div>
              <div className="flex justify-between">
                <span className="text-outline">Total</span>
                <span className="font-bold text-deep-navy">
                  ₹{Number(placedOrder.totalAmount || 0).toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/orders"
                className="inline-flex items-center justify-center gap-2 bg-deep-navy text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-deep-navy/90 transition-colors"
              >
                Track in My Orders <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center justify-center border border-outline-variant/60 text-deep-navy px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-surface-container transition-colors"
              >
                Continue Browsing
              </Link>
            </div>
          </section>
        ) : items.length === 0 ? (
          <section className="bg-white border border-outline-variant/40 rounded-xl p-10 text-center max-w-lg mx-auto">
            <ShoppingBag className="w-8 h-8 text-outline mx-auto mb-3" />
            <h1 className="text-xl font-semibold text-deep-navy mb-2">Your cart is empty</h1>
            <p className="text-sm text-outline mb-6">
              Add at least one digital product before checking out.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 bg-deep-navy text-white px-5 py-2.5 rounded-lg text-sm font-semibold"
            >
              Browse Products
            </Link>
          </section>
        ) : (
          <>
            <div className="mb-8 border-b border-outline-variant/30 pb-5">
              <h1 className="font-headline-lg text-3xl font-semibold text-deep-navy">
                Checkout
              </h1>
              <p className="text-sm text-on-surface-variant mt-1">
                Review your items and confirm your delivery email. No shipping address required.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
              {/* Left: Delivery & Method */}
              <div className="md:col-span-2 space-y-6">
                <section className="bg-white border border-outline-variant/40 rounded-lg p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-deep-navy flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Digital Delivery Account
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-surface border border-outline-variant/30 rounded-md p-3.5">
                    <div>
                      <p className="text-xs text-outline">Name</p>
                      <p className="font-semibold text-deep-navy">{userInfo.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-outline">Delivery Email</p>
                      <p className="font-semibold text-deep-navy break-all">{userInfo.email}</p>
                    </div>
                  </div>
                  <p className="text-xs text-on-surface-variant">
                    Once our admin accepts your order, the digital product will be sent straight to this email address.
                  </p>
                </section>

                <section className="bg-white border border-outline-variant/40 rounded-lg p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-deep-navy">Confirmation Option</h2>
                  <div className="space-y-2.5">
                    {[
                      {
                        id: "MANUAL" as const,
                        title: "Request Order & Confirm with Admin",
                        desc: "Order goes to Admin as Pending. Once accepted, your item is delivered to your email.",
                      },
                      {
                        id: "COD" as const,
                        title: "Pay on Confirmation",
                        desc: "Complete payment upon admin approval before email delivery.",
                      },
                    ].map((opt) => (
                      <label
                        key={opt.id}
                        className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                          paymentMethod === opt.id
                            ? "border-deep-navy bg-deep-navy/[0.03]"
                            : "border-outline-variant/40 hover:border-outline-variant"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === opt.id}
                          onChange={() => setPaymentMethod(opt.id)}
                          className="mt-1 accent-deep-navy"
                        />
                        <div>
                          <p className="text-sm font-semibold text-deep-navy">{opt.title}</p>
                          <p className="text-xs text-on-surface-variant mt-0.5">{opt.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </section>

                <div className="flex items-start gap-2.5 text-xs text-on-surface-variant px-1">
                  <ShieldCheck className="w-4 h-4 text-deep-navy shrink-0 mt-0.5" />
                  <span>
                    Totals are recalculated securely on our server from live catalog prices. You can follow your order status anytime in <strong>My Orders</strong>.
                  </span>
                </div>
              </div>

              {/* Right: Summary */}
              <aside className="bg-white border border-outline-variant/40 rounded-lg p-5 space-y-4">
                <h2 className="text-sm font-semibold text-deep-navy border-b border-outline-variant/25 pb-3">
                  Order Summary ({items.reduce((s, i) => s + i.quantity, 0)})
                </h2>

                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div key={item.productId} className="flex items-center justify-between gap-2 text-sm">
                      <div className="min-w-0">
                        <p className="font-medium text-deep-navy truncate">{item.title}</p>
                        <p className="text-xs text-outline">Qty {item.quantity}</p>
                      </div>
                      <span className="font-semibold text-on-surface shrink-0">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-outline-variant/25 pt-3 flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">Total</span>
                  <span className="text-lg font-bold text-deep-navy">
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>

                {error && (
                  <p className="text-xs text-error bg-red-50 border border-red-200 rounded-md px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  onClick={handlePlaceOrder}
                  disabled={submitting}
                  className="w-full bg-deep-navy text-white py-3 rounded-lg text-sm font-semibold hover:bg-deep-navy/90 transition-colors disabled:opacity-60"
                >
                  {submitting ? "Placing Order..." : "Place Order"}
                </button>
              </aside>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
