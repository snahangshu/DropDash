"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Mail, ShieldCheck, ShoppingBag } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useCart } from "@/context/CartContext";
import { StarDisplay } from "@/components/products/ProductReviews";
import api from "@/services/api";

interface Product {
  _id: string;
  title: string;
  description?: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  category?: string;
  rating?: number;
  numReviews?: number;
}

interface CollectionCard {
  _id: string;
  title: string;
  subtitle?: string;
  category: string;
  imageUrl: string;
  order: number;
}

const DEFAULT_COLLECTIONS: CollectionCard[] = [
  {
    _id: "default-1",
    title: "Modern Living",
    subtitle: "Explore Collection",
    category: "Digital",
    imageUrl:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=1000",
    order: 1,
  },
  {
    _id: "default-2",
    title: "Artisan Craft",
    category: "Artisan Craft",
    imageUrl:
      "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&q=80&w=600",
    order: 2,
  },
  {
    _id: "default-3",
    title: "Tech Essentials",
    category: "Tech Essentials",
    imageUrl:
      "https://images.unsplash.com/photo-1491933382434-500287f9b54b?auto=format&fit=crop&q=80&w=600",
    order: 3,
  },
];

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<CollectionCard[]>(DEFAULT_COLLECTIONS);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/products").catch(() => ({ data: [] })),
      api.get("/collections").catch(() => ({ data: [] })),
    ])
      .then(([prodRes, colRes]) => {
        if (!active) return;
        setProducts(Array.isArray(prodRes.data) ? prodRes.data : []);
        if (Array.isArray(colRes.data) && colRes.data.length > 0) {
          setCollections(colRes.data);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const displayCollections = collections.slice(0, 3);
  const primaryCard = displayCollections[0];
  const secondaryCards = displayCollections.slice(1);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 pt-[72px]">
        {/* Clean Full-Bleed Hero Video */}
        <section className="relative w-full h-[85vh] min-h-[520px] flex items-center justify-center overflow-hidden bg-deep-navy">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover opacity-95"
          >
            <source src="/video.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <div className="absolute inset-0 bg-gradient-to-t from-deep-navy/70 via-transparent to-transparent pointer-events-none" />
        </section>

        {/* Curated Collections (Admin-editable + Category-linked Bento Grid) */}
        <section id="collections" className="py-24 px-5 md:px-16 max-w-7xl mx-auto w-full scroll-mt-20">
          <div className="text-center mb-16">
            <h2 className="font-headline-lg text-3xl md:text-[40px] font-semibold text-deep-navy mb-4 tracking-tight">
              Curated Collections
            </h2>
            <div className="w-16 h-1 bg-prestige-gold mx-auto" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-auto md:h-[600px]">
            {primaryCard && (
              <Link
                href={`/products?category=${encodeURIComponent(primaryCard.category)}`}
                className="md:col-span-2 md:row-span-2 relative group overflow-hidden bg-surface-container-low rounded-lg hover-lift min-h-[320px]"
              >
                <div className="absolute inset-0 bg-deep-navy/25 group-hover:bg-deep-navy/40 transition-colors duration-500 z-10" />
                <img
                  src={primaryCard.imageUrl}
                  alt={primaryCard.title}
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-in-out"
                />
                <div className="absolute bottom-8 left-8 z-20">
                  <h3 className="font-headline-md text-2xl font-semibold text-white mb-2">
                    {primaryCard.title}
                  </h3>
                  <p className="text-sm text-white/90 flex items-center gap-2 group-hover:text-prestige-gold transition-colors">
                    {primaryCard.subtitle || "Explore Collection"}{" "}
                    <ArrowRight className="w-4 h-4" />
                  </p>
                </div>
              </Link>
            )}

            {secondaryCards.map((card) => (
              <Link
                key={card._id}
                href={`/products?category=${encodeURIComponent(card.category)}`}
                className="relative group overflow-hidden bg-surface-container-low rounded-lg hover-lift min-h-[260px]"
              >
                <div className="absolute inset-0 bg-deep-navy/25 group-hover:bg-deep-navy/40 transition-colors duration-500 z-10" />
                <img
                  src={card.imageUrl}
                  alt={card.title}
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-in-out"
                />
                <div className="absolute bottom-6 left-6 z-20">
                  <h3 className="font-headline-md text-xl font-semibold text-white">
                    {card.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Trending Now */}
        <section className="py-24 bg-white">
          <div className="px-5 md:px-16 max-w-7xl mx-auto mb-12 flex justify-between items-end">
            <div>
              <h2 className="font-headline-lg text-3xl md:text-[40px] font-semibold text-deep-navy mb-3 tracking-tight">
                Trending Now
              </h2>
              <p className="text-base text-on-surface-variant">
                Discover what&apos;s capturing attention this week.
              </p>
            </div>
            <Link
              href="/products"
              className="hidden md:flex items-center gap-2 text-sm font-semibold text-deep-navy hover:text-prestige-gold transition-colors"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="px-5 md:px-16 max-w-7xl mx-auto">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="animate-pulse space-y-4">
                    <div className="w-full aspect-[4/5] bg-surface-container rounded-lg" />
                    <div className="h-4 bg-surface-container rounded w-3/4" />
                    <div className="h-4 bg-surface-container rounded w-1/3" />
                  </div>
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {products.slice(0, 8).map((item) => (
                  <article key={item._id} className="group flex flex-col">
                    <Link
                      href={`/product/${item._id}`}
                      className="block w-full aspect-[4/5] mb-4 overflow-hidden bg-surface-container rounded-lg hover-lift relative"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </Link>
                    <div className="flex flex-col flex-1 text-left">
                      <p className="text-[11px] font-medium text-outline mb-1 uppercase tracking-wider">
                        {item.category || "Digital"}
                      </p>
                      <Link
                        href={`/product/${item._id}`}
                        className="font-headline-md text-lg font-semibold text-deep-navy mb-1 truncate hover:underline"
                      >
                        {item.title}
                      </Link>
                      {(item.numReviews || 0) > 0 && (
                        <div className="flex items-center gap-1.5 mb-2">
                          <StarDisplay rating={item.rating || 0} />
                          <span className="text-[11px] text-outline">
                            {(item.rating || 0).toFixed(1)} ({item.numReviews})
                          </span>
                        </div>
                      )}
                      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                        <p className="text-base font-medium text-on-surface-variant">
                          ₹{item.price.toLocaleString("en-IN")}
                        </p>
                        <button
                          onClick={() =>
                            addItem({
                              productId: item._id,
                              title: item.title,
                              price: item.price,
                              imageUrl: item.imageUrl,
                              category: item.category,
                            })
                          }
                          className="text-xs font-semibold text-deep-navy border border-outline-variant/60 hover:border-deep-navy hover:bg-deep-navy hover:text-white px-3 py-1.5 rounded-md transition-colors"
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="w-full text-center py-14 text-outline">
                New products are coming soon.
              </div>
            )}

            <div className="mt-10 md:hidden text-center">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-sm font-semibold text-deep-navy border border-deep-navy px-6 py-3 rounded hover:bg-deep-navy hover:text-white transition-colors"
              >
                View All
              </Link>
            </div>
          </div>
        </section>

        {/* Digital Delivery Trust Strip */}
        <section className="py-24 px-5 md:px-16 bg-surface">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-6 text-deep-navy">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="font-headline-md text-xl font-semibold text-deep-navy mb-3">
                Easy Ordering
              </h3>
              <p className="text-sm leading-relaxed text-on-surface-variant max-w-xs">
                Add items to your cart and place your order securely using your account email.
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-6 text-deep-navy">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="font-headline-md text-xl font-semibold text-deep-navy mb-3">
                Admin Verified
              </h3>
              <p className="text-sm leading-relaxed text-on-surface-variant max-w-xs">
                Every order is reviewed and accepted by our team before digital fulfillment.
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-6 text-deep-navy">
                <Mail className="w-7 h-7" />
              </div>
              <h3 className="font-headline-md text-xl font-semibold text-deep-navy mb-3">
                Direct Email Delivery
              </h3>
              <p className="text-sm leading-relaxed text-on-surface-variant max-w-xs">
                Your digital product is delivered straight to your inbox—track status live in My Orders.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
