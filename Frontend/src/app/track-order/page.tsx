"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import OrderStatusTimeline, {
  OrderStatus,
  OrderStatusBadge,
} from "@/components/orders/OrderStatusTimeline";
import { useAuth } from "@/context/AuthContext";
import api from "@/services/api";

interface TrackedOrder {
  _id: string;
  status: OrderStatus;
  deliveryEmail: string;
  totalAmount: number;
  items?: Array<{ title: string; price: number; quantity: number; imageUrl?: string }>;
  product?: { title: string; price: number; imageUrl?: string };
  deliveryNote?: string;
  createdAt: string;
  acceptedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
}

export default function TrackOrderPage() {
  const { userInfo } = useAuth();
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState(userInfo?.email || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setOrder(null);

    if (!orderId.trim() || !email.trim()) {
      setError("Please enter both your Order ID and account email.");
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.post("/orders/track", {
        orderId: orderId.trim(),
        email: email.trim(),
      });
      setOrder(data);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Could not find an order matching that Order ID and email."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 pt-32 pb-24 px-5 md:px-16 max-w-3xl mx-auto w-full">
        {/* Centered Editorial Header */}
        <div className="text-center mb-12">
          <h1 className="font-headline-lg text-4xl md:text-5xl font-bold text-deep-navy mb-4 tracking-tight">
            Track Order
          </h1>
          <p className="text-base text-on-surface-variant max-w-lg mx-auto leading-relaxed">
            Enter your order details below to check whether your digital order is pending, accepted, or delivered to your email.
          </p>
        </div>

        {/* Centered Ambient Card */}
        <div className="max-w-lg mx-auto bg-white ambient-shadow rounded-xl p-8 md:p-10 border border-outline-variant/25">
          <form onSubmit={handleTrack} className="space-y-6">
            <div>
              <label htmlFor="orderId" className="block text-xs font-semibold text-deep-navy mb-2">
                Order Number
              </label>
              <input
                id="orderId"
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Paste your 24-character Order ID"
                className="w-full px-4 py-3 border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-deep-navy mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email used for order"
                className="w-full px-4 py-3 border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors"
              />
            </div>

            {error && (
              <p className="text-sm text-error bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-deep-navy text-white py-3.5 rounded-lg text-sm font-semibold hover:bg-deep-navy/90 transition-colors disabled:opacity-60"
            >
              {loading ? "Checking Status..." : "Check Order Status"}
            </button>
          </form>

          {userInfo && (
            <div className="mt-6 text-center">
              <Link
                href="/orders"
                className="text-sm font-medium text-deep-navy hover:text-prestige-gold transition-colors underline"
              >
                View all orders in My Orders
              </Link>
            </div>
          )}
        </div>

        {/* Live Result Card */}
        {order && (
          <section className="mt-10 bg-white ambient-shadow rounded-xl p-8 border border-outline-variant/25 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-outline-variant/25 pb-4">
              <div>
                <p className="text-xs font-mono text-outline">Order ID: {order._id}</p>
                <p className="text-sm text-on-surface-variant mt-1">
                  Delivery Email: <strong className="text-deep-navy">{order.deliveryEmail}</strong>
                </p>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>

            <OrderStatusTimeline
              status={order.status}
              createdAt={order.createdAt}
              acceptedAt={order.acceptedAt}
              deliveredAt={order.deliveredAt}
              cancelledAt={order.cancelledAt}
              deliveryEmail={order.deliveryEmail}
            />

            {order.deliveryNote && (
              <div className="bg-surface border border-outline-variant/30 rounded-lg px-4 py-3 text-sm text-on-surface">
                <span className="font-semibold text-deep-navy">Admin Note: </span>
                {order.deliveryNote}
              </div>
            )}

            <div className="pt-3 border-t border-outline-variant/25 flex items-center justify-between text-sm">
              <span className="text-on-surface-variant">Total Amount</span>
              <span className="text-lg font-bold text-deep-navy">
                ₹{(order.totalAmount || order.product?.price || 0).toLocaleString("en-IN")}
              </span>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
