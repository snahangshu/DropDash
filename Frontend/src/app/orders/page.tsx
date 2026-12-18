"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import OrderStatusTimeline, {
  OrderStatus,
  OrderStatusBadge,
} from "@/components/orders/OrderStatusTimeline";
import { useAuth } from "@/context/AuthContext";
import api from "@/services/api";
import { Mail, RefreshCw, ShoppingBag } from "lucide-react";

interface OrderItem {
  product?: string;
  title: string;
  price: number;
  imageUrl?: string;
  quantity: number;
}

interface Order {
  _id: string;
  status: OrderStatus;
  deliveryEmail?: string;
  totalAmount?: number;
  items?: OrderItem[];
  product?: { _id?: string; title: string; price: number; imageUrl?: string };
  deliveryNote?: string;
  emailSent?: boolean;
  createdAt: string;
  acceptedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
}

export default function MyOrdersPage() {
  const { userInfo, isHydrated } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/orders/myorders");
      setOrders(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load your orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isHydrated) return;
    if (!userInfo) {
      router.replace("/login?redirect=/orders");
      return;
    }
    fetchOrders();
  }, [isHydrated, userInfo, router]);

  if (!isHydrated || !userInfo) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 pt-28 px-4 flex justify-center">
          <p className="text-sm text-outline">Checking your account...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 pt-24 pb-20 px-4 md:px-8 max-w-5xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-variant/30 pb-6 mb-8">
          <div>
            <h1 className="font-headline-lg text-3xl font-semibold text-deep-navy">
              My Orders
            </h1>
            <p className="text-sm text-on-surface-variant mt-1 flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-deep-navy" />
              Digital deliveries are sent to{" "}
              <strong className="text-deep-navy">{userInfo.email || "your email"}</strong>
            </p>
          </div>
          <button
            onClick={fetchOrders}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border border-outline-variant/60 rounded-md bg-white text-deep-navy hover:bg-surface-container transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh Status
          </button>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="bg-white border border-outline-variant/30 rounded-lg p-6 animate-pulse space-y-4">
                <div className="h-4 w-40 bg-surface-container rounded" />
                <div className="h-16 w-full bg-surface-container rounded" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white border border-red-200 rounded-lg p-6 text-center">
            <p className="text-sm text-error mb-3">{error}</p>
            <button
              onClick={fetchOrders}
              className="px-4 py-2 text-sm font-medium bg-deep-navy text-white rounded-md"
            >
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-outline-variant/35 rounded-lg p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-5 h-5 text-outline" />
            </div>
            <h2 className="text-lg font-semibold text-deep-navy mb-1">No orders yet</h2>
            <p className="text-sm text-outline mb-6">
              When you place an order, you can track its approval and email delivery status right here.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 bg-deep-navy text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-deep-navy/90 transition-colors"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const items: OrderItem[] =
                order.items && order.items.length > 0
                  ? order.items
                  : order.product
                    ? [
                        {
                          title: order.product.title,
                          price: order.product.price,
                          imageUrl: order.product.imageUrl,
                          quantity: 1,
                        },
                      ]
                    : [];

              const total =
                typeof order.totalAmount === "number" && order.totalAmount > 0
                  ? order.totalAmount
                  : items.reduce((s, i) => s + i.price * i.quantity, 0);

              return (
                <section
                  key={order._id}
                  className="bg-white border border-outline-variant/40 rounded-lg p-5 md:p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-outline-variant/25 pb-4">
                    <div>
                      <p className="text-xs text-outline font-mono">
                        Order ID: {order._id}
                      </p>
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        Placed{" "}
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <OrderStatusBadge status={order.status} />
                      <span className="text-base font-bold text-deep-navy">
                        ₹{total.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="space-y-3">
                    {items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              className="w-12 h-12 rounded-md object-cover border border-outline-variant/25 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-md bg-surface-container shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-deep-navy truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-outline">
                              Qty: {item.quantity} &times; ₹{item.price.toLocaleString("en-IN")}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-medium text-on-surface shrink-0">
                          ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Digital Delivery Timeline */}
                  <OrderStatusTimeline
                    status={order.status}
                    createdAt={order.createdAt}
                    acceptedAt={order.acceptedAt}
                    deliveredAt={order.deliveredAt}
                    cancelledAt={order.cancelledAt}
                    deliveryEmail={order.deliveryEmail || userInfo.email}
                  />

                  {order.deliveryNote && (
                    <div className="bg-surface border border-outline-variant/30 rounded-md px-4 py-3 text-sm text-on-surface">
                      <span className="font-semibold text-deep-navy">Admin Note: </span>
                      {order.deliveryNote}
                    </div>
                  )}

                  {order.status === "DELIVERED" && (
                    <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">
                      Delivered to <strong>{order.deliveryEmail || userInfo.email}</strong>. Please check your inbox (and spam/promotions folder) if you don&apos;t see it right away.
                    </p>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
