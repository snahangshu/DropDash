"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import api from "@/services/api";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import ProductReviews, { StarDisplay } from "@/components/products/ProductReviews";
import {
  Mail,
  ShieldCheck,
  CheckCircle2,
  ShoppingBag,
  Minus,
  Plus,
  ArrowRight,
} from "lucide-react";

interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  videoUrl?: string;
  images?: string[];
  category?: string;
  specifications?: string[];
  rating?: number;
  numReviews?: number;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addItem } = useCart();
  const { userInfo } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [activeImage, setActiveImage] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [ratingSummary, setRatingSummary] = useState<{ rating: number; numReviews: number }>({
    rating: 0,
    numReviews: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const id = params?.id;
    if (!id) return;

    let active = true;
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        const { data } = await api.get(`/products/${id}`);
        if (active) {
          setProduct(data);
          setActiveImage(data.imageUrl);
          setRatingSummary({
            rating: data.rating || 0,
            numReviews: data.numReviews || 0,
          });
        }
      } catch (err: any) {
        if (active) {
          setError(err?.response?.data?.message || "Product not found");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProduct();
    return () => {
      active = false;
    };
  }, [params?.id]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(
      {
        productId: product._id,
        title: product.title,
        price: product.price,
        imageUrl: product.imageUrl,
        category: product.category,
      },
      quantity
    );
  };

  const handleBuyNow = () => {
    if (!product) return;
    addItem(
      {
        productId: product._id,
        title: product.title,
        price: product.price,
        imageUrl: product.imageUrl,
        category: product.category,
      },
      quantity
    );
    if (!userInfo || !userInfo.email) {
      router.push("/login?redirect=/checkout");
    } else {
      router.push("/checkout");
    }
  };

  const gallery = product
    ? Array.from(new Set([product.imageUrl, ...(product.images || [])].filter(Boolean)))
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 pt-24 pb-20 px-4 md:px-8 max-w-6xl mx-auto w-full">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 animate-pulse">
            <div className="aspect-square bg-surface-container rounded-xl" />
            <div className="space-y-4 py-4">
              <div className="h-4 w-24 bg-surface-container rounded" />
              <div className="h-8 w-3/4 bg-surface-container rounded" />
              <div className="h-6 w-32 bg-surface-container rounded" />
              <div className="h-24 w-full bg-surface-container rounded" />
              <div className="h-12 w-full bg-surface-container rounded" />
            </div>
          </div>
        ) : error || !product ? (
          <div className="bg-white border border-outline-variant/40 rounded-xl p-12 text-center">
            <h1 className="text-xl font-semibold text-deep-navy mb-2">Product not found</h1>
            <p className="text-sm text-outline mb-6">{error || "This item may have been removed."}</p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 bg-deep-navy text-white px-5 py-2.5 rounded-lg text-sm font-semibold"
            >
              Back to Catalog
            </Link>
          </div>
        ) : (
          <>
            <nav className="text-xs text-outline mb-6 flex items-center gap-2">
              <Link href="/" className="hover:text-deep-navy">Home</Link>
              <span>/</span>
              <Link href="/products" className="hover:text-deep-navy">Products</Link>
              <span>/</span>
              <span className="text-deep-navy truncate">{product.title}</span>
            </nav>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14 items-start">
              {/* Gallery */}
              <div className="space-y-3">
                <div className="aspect-square rounded-xl overflow-hidden bg-white border border-outline-variant/40">
                  <img
                    src={activeImage || product.imageUrl}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                {gallery.length > 1 && (
                  <div className="flex gap-2.5 overflow-x-auto pb-1">
                    {gallery.map((imgUrl) => (
                      <button
                        key={imgUrl}
                        onClick={() => setActiveImage(imgUrl)}
                        className={`w-16 h-16 rounded-lg overflow-hidden border shrink-0 transition-colors ${
                          activeImage === imgUrl
                            ? "border-deep-navy ring-1 ring-deep-navy"
                            : "border-outline-variant/40 opacity-80 hover:opacity-100"
                        }`}
                      >
                        <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
                {product.videoUrl && (
                  <div className="rounded-xl overflow-hidden border border-outline-variant/40 bg-black">
                    <video
                      src={product.videoUrl}
                      controls
                      preload="metadata"
                      className="w-full max-h-[360px]"
                    />
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-outline">
                    {product.category || "Digital Product"}
                  </span>
                  <h1 className="font-headline-lg text-3xl font-semibold text-deep-navy mt-1">
                    {product.title}
                  </h1>
                  <a
                    href="#reviews"
                    className="inline-flex items-center gap-2 mt-2 text-xs text-on-surface-variant hover:text-deep-navy"
                  >
                    <StarDisplay rating={ratingSummary.rating} />
                    <span>
                      {ratingSummary.numReviews > 0
                        ? `${ratingSummary.rating.toFixed(1)} (${ratingSummary.numReviews} ${
                            ratingSummary.numReviews === 1 ? "review" : "reviews"
                          })`
                        : "Be the first to review"}
                    </span>
                  </a>
                  <div className="flex items-baseline gap-3 mt-3">
                    <span className="text-2xl font-bold text-deep-navy">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-base text-outline line-through">
                        ₹{product.originalPrice.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-on-surface-variant whitespace-pre-line">
                  {product.description}
                </p>

                {/* Quantity */}
                <div className="flex items-center gap-4 pt-2">
                  <span className="text-xs font-semibold text-deep-navy uppercase tracking-wider">
                    Quantity
                  </span>
                  <div className="inline-flex items-center border border-outline-variant/60 rounded-lg bg-white">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="p-2.5 text-on-surface-variant hover:bg-surface-container rounded-l-lg transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 text-sm font-semibold text-deep-navy">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                      className="p-2.5 text-on-surface-variant hover:bg-surface-container rounded-r-lg transition-colors"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-deep-navy text-white py-3.5 px-6 rounded-lg text-sm font-semibold hover:bg-deep-navy/90 transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Add to Cart
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="flex-1 inline-flex items-center justify-center gap-2 border border-deep-navy text-deep-navy bg-white py-3.5 px-6 rounded-lg text-sm font-semibold hover:bg-surface-container transition-colors"
                  >
                    Buy Now
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* How Digital Delivery Works */}
                <div className="bg-white border border-outline-variant/40 rounded-lg p-5 space-y-3">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-deep-navy">
                    How Delivery Works
                  </h2>
                  <ul className="space-y-2.5 text-sm text-on-surface-variant">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-deep-navy shrink-0 mt-0.5" />
                      <span>Sign in with your email and place your order.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-deep-navy shrink-0 mt-0.5" />
                      <span>Our admin verifies and accepts your order in the dashboard.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Mail className="w-4 h-4 text-deep-navy shrink-0 mt-0.5" />
                      <span>Your digital product is emailed directly to you—track status anytime in <strong>My Orders</strong>.</span>
                    </li>
                  </ul>
                </div>

                {product.specifications && product.specifications.length > 0 && (
                  <div className="border-t border-outline-variant/30 pt-5">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-deep-navy mb-3">
                      What&apos;s Included
                    </h2>
                    <ul className="list-disc list-inside space-y-1.5 text-sm text-on-surface-variant">
                      {product.specifications.map((spec, i) => (
                        <li key={i}>{spec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <ProductReviews
              productId={product._id}
              onSummaryChange={setRatingSummary}
            />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
