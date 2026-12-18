"use client";

import Link from "next/link";
import {
  User,
  ShoppingBag,
  Menu,
  X,
  ArrowLeft,
  LogOut,
  LayoutDashboard,
  ClipboardList,
  LogIn,
  Package,
} from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useState } from "react";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { userInfo, logout } = useAuth();
  const { totalItems, openCart } = useCart();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/products", label: "Shop All" },
    { href: "/products?filter=new", label: "New Arrivals" },
    { href: "/#collections", label: "Collections" },
    ...(userInfo ? [{ href: "/orders", label: "My Orders" }] : []),
    ...(userInfo?.role === "ADMIN" ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/95 backdrop-blur-md border-b border-outline-variant/30 shadow-sm">
      <div className="max-w-7xl mx-auto flex justify-between items-center px-5 md:px-10 h-[72px]">
        {/* Left: Mobile toggle + Back + Brand */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden text-deep-navy hover:bg-surface-container p-2 rounded-lg transition-colors"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {!isHome && (
            <button
              onClick={() => router.back()}
              className="hidden sm:inline-flex text-deep-navy hover:bg-surface-container p-2 rounded-full transition-colors mr-1"
              title="Go Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          <Link href="/" className="flex items-center gap-2 shrink-0">
            <img
              src="/logo.png"
              alt="dropdash.in"
              className="h-10 w-auto object-contain"
            />
            <span className="font-headline-md text-xl font-bold tracking-tight text-deep-navy">
              dropdash.in
            </span>
          </Link>
        </div>

        {/* Center: Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const active = link.href.includes("?") || link.href.includes("#")
              ? false
              : pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-semibold tracking-wide pb-1 transition-colors ${
                  active
                    ? "text-deep-navy border-b-2 border-prestige-gold"
                    : "text-on-surface-variant hover:text-deep-navy"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right: Account + Order Status + Cart */}
        <div className="flex items-center gap-3 text-deep-navy">
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu((prev) => !prev)}
              className="hover:opacity-75 p-2 rounded-full transition-opacity flex items-center gap-1.5"
              aria-label="Account menu"
            >
              <User className={`w-6 h-6 ${userInfo ? "text-prestige-gold" : "text-deep-navy"}`} />
            </button>

            {showProfileMenu && (
              <>
                <button
                  aria-label="Close account menu"
                  onClick={() => setShowProfileMenu(false)}
                  className="fixed inset-0 z-40 cursor-default"
                />
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-outline-variant/30 py-2 z-50">
                  {userInfo ? (
                    <>
                      <div className="px-4 py-2.5 border-b border-outline-variant/25 mb-1">
                        <p className="text-sm font-bold truncate text-deep-navy">
                          {userInfo.name}
                        </p>
                        <p className="text-xs text-outline truncate">
                          {userInfo.email || userInfo.phone || "No email on file"}
                        </p>
                      </div>
                      <Link
                        href="/orders"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-deep-navy hover:bg-surface-container transition-colors"
                      >
                        <ClipboardList className="w-4 h-4" />
                        My Orders
                      </Link>
                      {userInfo.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          onClick={() => setShowProfileMenu(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-deep-navy hover:bg-surface-container transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          Admin Dashboard
                        </Link>
                      )}
                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-error hover:bg-red-50 transition-colors mt-1 border-t border-outline-variant/25 pt-2.5"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <div className="p-2.5 space-y-1.5">
                      <Link
                        href="/login"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center justify-center gap-2 w-full bg-deep-navy text-white text-sm font-semibold py-2.5 rounded-lg hover:bg-deep-navy/90 transition-colors"
                      >
                        <LogIn className="w-4 h-4" />
                        Sign In
                      </Link>
                      <Link
                        href="/register"
                        onClick={() => setShowProfileMenu(false)}
                        className="block text-center w-full text-sm text-on-surface-variant hover:text-deep-navy py-2 rounded-lg hover:bg-surface-container transition-colors"
                      >
                        Create Account
                      </Link>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <Link
            href="/track-order"
            className="hidden md:inline-flex hover:opacity-75 p-2 rounded-full transition-opacity"
            title="Check Order Status"
          >
            <Package className="w-6 h-6" />
          </Link>

          <button
            onClick={openCart}
            className="hover:opacity-75 p-2 rounded-full transition-opacity relative"
            title="Open Cart"
            aria-label="Open Cart"
          >
            <ShoppingBag className="w-6 h-6" />
            {totalItems > 0 && (
              <span className="absolute top-0.5 right-0.5 bg-prestige-gold text-deep-navy text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center">
                {totalItems > 99 ? "99+" : totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-outline-variant/30 bg-white px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-md text-sm font-medium text-deep-navy hover:bg-surface-container transition-colors"
            >
              {link.label}
            </Link>
          ))}
          {!userInfo && (
            <div className="pt-2 border-t border-outline-variant/25 flex gap-2">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2 rounded-md bg-deep-navy text-white text-sm font-medium"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2 rounded-md border border-outline-variant text-deep-navy text-sm font-medium"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
