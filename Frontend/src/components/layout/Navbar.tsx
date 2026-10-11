"use client";

import Link from "next/link";
import Image from "next/image";
import { User, ShoppingBag, Menu, Package, ArrowLeft, LogOut, LayoutDashboard } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { userInfo, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/90 border-b border-outline-variant/30 shadow-sm transition-all duration-500 ease-in-out backdrop-blur-md">
      <div className="flex justify-between items-center px-4 md:px-8 py-2 w-full">
        <div className="flex items-center">
          {/* Mobile Menu Toggle (Left) */}
          <button className="md:hidden text-deep-navy hover:opacity-80 transition-opacity duration-300 p-2 mr-1">
            <Menu className="w-6 h-6" />
          </button>
          
          {/* Back Button (Global) */}
          {!isHome && (
            <button 
              onClick={() => router.back()} 
              className="text-deep-navy hover:bg-surface-container-high p-2 rounded-full transition-all duration-300 mr-2"
              title="Go Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Brand Logo & Name */}
        <Link href="/" className="flex items-center -ml-8">
          <img
            src="/logo.png"
            alt="dropdash.in"
            className="h-[70px] w-auto object-contain"
          />
          <span className="font-headline-md text-xl font-bold text-deep-navy -ml-8">dropdash.in</span>
        </Link>

        {/* Navigation Links (Desktop) */}
        <div className="hidden md:flex items-center space-x-8">
          <Link href="/products" className="text-deep-navy border-b-2 border-prestige-gold pb-1 font-label-md text-label-md hover:opacity-80 transition-opacity duration-300">
            Shop All
          </Link>
          <Link href="#" className="text-on-surface-variant hover:text-deep-navy transition-colors font-label-md text-label-md hover:opacity-80 duration-300">
            New Arrivals
          </Link>
          <Link href="#" className="text-on-surface-variant hover:text-deep-navy transition-colors font-label-md text-label-md hover:opacity-80 duration-300">
            Collections
          </Link>
          <Link href="#" className="text-on-surface-variant hover:text-deep-navy transition-colors font-label-md text-label-md hover:opacity-80 duration-300">
            Our Story
          </Link>
        </div>

        {/* Trailing Icons */}
        <div className="flex items-center space-x-4 text-deep-navy">
          <div className="relative hidden md:block">
            <button 
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="hover:opacity-80 transition-opacity duration-300 p-2 flex items-center"
            >
              <User className={`w-6 h-6 ${userInfo ? 'text-prestige-gold' : ''}`} />
            </button>

            {/* Profile Dropdown */}
            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-surface-variant/30 py-2 z-50">
                {userInfo ? (
                  <>
                    <div className="px-4 py-2 border-b border-surface-variant/30 mb-2">
                      <p className="text-sm font-bold truncate text-deep-navy">{userInfo.name}</p>
                      <p className="text-xs text-outline truncate">{userInfo.phone || userInfo.email}</p>
                    </div>
                    {userInfo.role === 'ADMIN' && (
                      <Link href="/admin" onClick={() => setShowProfileMenu(false)} className="flex items-center px-4 py-2 text-sm text-deep-navy hover:bg-surface-container-low transition-colors">
                        <LayoutDashboard className="w-4 h-4 mr-2" /> Admin Dashboard
                      </Link>
                    )}
                    <button 
                      onClick={() => {
                        logout();
                        setShowProfileMenu(false);
                      }} 
                      className="w-full flex items-center px-4 py-2 text-sm text-error hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4 mr-2" /> Sign Out
                    </button>
                  </>
                ) : (
                  <div className="px-4 py-2 text-sm text-outline">
                    Please add an item to your cart to sign in.
                  </div>
                )}
              </div>
            )}
          </div>
          <Link href="/track-order" className="hover:opacity-80 transition-opacity duration-300 p-2 hidden md:block" title="Track Order">
            <Package className="w-6 h-6" />
          </Link>
          <button className="hover:opacity-80 transition-opacity duration-300 p-2 relative" title="Cart">
            <ShoppingBag className="w-6 h-6" />
            <span className="absolute top-1 right-1 bg-prestige-gold text-deep-navy text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              2
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
}
