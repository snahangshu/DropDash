"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight, Mail } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

export default function CartDrawer() {
  const router = useRouter();
  const { items, subtotal, isOpen, closeCart, updateQuantity, removeItem } = useCart();
  const { userInfo } = useAuth();

  if (!isOpen) return null;

  const handleCheckout = () => {
    closeCart();
    if (!userInfo || !userInfo.email) {
      router.push("/login?redirect=/checkout");
    } else {
      router.push("/checkout");
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      {/* Backdrop */}
      <button
        aria-label="Close cart"
        onClick={closeCart}
        className="absolute inset-0 bg-ink-black/40 transition-opacity"
      />

      {/* Drawer */}
      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-outline-variant/40">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant/30">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-deep-navy" />
            <h2 className="font-headline-md text-lg font-semibold text-deep-navy">
              Your Cart ({items.reduce((sum, i) => sum + i.quantity, 0)})
            </h2>
          </div>
          <button
            onClick={closeCart}
            className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors"
            aria-label="Close cart drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-outline" />
              </div>
              <p className="text-base font-medium text-deep-navy mb-1">Your cart is empty</p>
              <p className="text-sm text-outline mb-6 max-w-[240px]">
                Browse our digital catalog and add items to place an order.
              </p>
              <Link
                href="/products"
                onClick={closeCart}
                className="inline-flex items-center gap-2 bg-deep-navy text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-deep-navy/90 transition-colors"
              >
                Browse Products <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.productId}
                className="flex gap-4 pb-4 border-b border-outline-variant/25 last:border-b-0"
              >
                <Link
                  href={`/product/${item.productId}`}
                  onClick={closeCart}
                  className="w-20 h-20 rounded-lg overflow-hidden bg-surface-container shrink-0 border border-outline-variant/20"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.productId}`}
                        onClick={closeCart}
                        className="text-sm font-semibold text-deep-navy line-clamp-2 hover:underline"
                      >
                        {item.title}
                      </Link>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="text-outline hover:text-error p-1 transition-colors shrink-0"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-on-surface mt-1">
                      ₹{item.price.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-outline-variant/50 rounded-md">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="p-1.5 text-on-surface-variant hover:bg-surface-container transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-semibold text-deep-navy">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="p-1.5 text-on-surface-variant hover:bg-surface-container transition-colors"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-medium text-on-surface-variant">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-outline-variant/30 px-6 py-5 bg-surface space-y-4">
            <div className="flex items-center gap-2 text-xs text-on-surface-variant bg-white border border-outline-variant/30 rounded-md px-3 py-2">
              <Mail className="w-4 h-4 text-deep-navy shrink-0" />
              <span>
                {userInfo?.email
                  ? `Digital delivery to ${userInfo.email}`
                  : "Sign in with your email at checkout to receive digital delivery."}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-on-surface-variant">Subtotal</span>
              <span className="text-lg font-bold text-deep-navy">
                ₹{subtotal.toLocaleString("en-IN")}
              </span>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full bg-deep-navy text-white py-3.5 rounded-lg text-sm font-semibold hover:bg-deep-navy/90 transition-colors flex items-center justify-center gap-2"
            >
              {userInfo?.email ? "Proceed to Checkout" : "Sign In & Checkout"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
