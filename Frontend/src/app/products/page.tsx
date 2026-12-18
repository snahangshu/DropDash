"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import api from "@/services/api";
import { useCart } from "@/context/CartContext";
import { StarDisplay } from "@/components/products/ProductReviews";
import { Search, ShoppingBag, SlidersHorizontal, Mail } from "lucide-react";

interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  category?: string;
  isNewArrival?: boolean;
  isSellingFast?: boolean;
  rating?: number;
  numReviews?: number;
}

function ProductsCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";
  const onlyNew = searchParams.get("filter") === "new";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc">("newest");
  const { addItem } = useCart();

  useEffect(() => {
    setCategory(searchParams.get("category") || "All");
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");
        const { data } = await api.get("/products");
        if (active) setProducts(Array.isArray(data) ? data : []);
      } catch (err: any) {
        if (active) {
          setError(err?.response?.data?.message || "Could not load products. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProducts();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    if (category && category !== "All") set.add(category);
    return ["All", ...Array.from(set)];
  }, [products, category]);

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    if (value === "All") {
      router.replace("/products");
    } else {
      router.replace(`/products?category=${encodeURIComponent(value)}`);
    }
  };

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const targetCat = category.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesNew = !onlyNew || Boolean(p.isNewArrival);
      const matchesCat =
        targetCat === "all" || (p.category || "").trim().toLowerCase() === targetCat;
      const matchesQuery =
        !query ||
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        (p.category || "").toLowerCase().includes(query);
      return matchesNew && matchesCat && matchesQuery;
    });

    if (sortBy === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, search, category, sortBy, onlyNew]);

  const resetFilters = () => {
    setSearch("");
    handleCategoryChange("All");
    setSortBy("newest");
  };

  return (
    <main className="flex-1 pt-24 pb-20 px-4 md:px-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-outline-variant/30 pb-6">
        <div>
          <h1 className="font-headline-lg text-3xl md:text-4xl font-semibold text-deep-navy">
            {onlyNew ? "New Arrivals" : category !== "All" ? category : "Digital Catalog"}
          </h1>
          <p className="text-sm text-on-surface-variant mt-2 flex items-center gap-1.5">
            <Mail className="w-4 h-4 text-deep-navy" />
            Every order is reviewed by our team and delivered directly to your account email.
          </p>
        </div>
        {!loading && !error && (
          <p className="text-xs font-medium text-outline">
            Showing {filteredProducts.length} of {products.length} items
          </p>
        )}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search digital products..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-outline-variant/50 rounded-lg text-sm text-on-surface focus:outline-none focus:border-deep-navy"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 bg-white border border-outline-variant/50 rounded-lg px-3 py-2">
            <SlidersHorizontal className="w-4 h-4 text-outline" />
            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="text-sm bg-transparent text-deep-navy focus:outline-none"
              aria-label="Filter by category"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-sm bg-white border border-outline-variant/50 rounded-lg px-3 py-2.5 text-deep-navy focus:outline-none"
            aria-label="Sort products"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* States */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="bg-white border border-outline-variant/30 rounded-lg overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-surface-container" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-surface-container rounded w-3/4" />
                <div className="h-3 bg-surface-container rounded w-1/2" />
                <div className="h-9 bg-surface-container rounded w-full mt-4" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-white border border-red-200 rounded-lg p-8 text-center">
          <p className="text-sm font-medium text-error mb-3">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 text-sm font-medium bg-deep-navy text-white rounded-md"
          >
            Retry
          </button>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-outline-variant/30 rounded-lg p-12 text-center">
          <p className="text-base font-semibold text-deep-navy mb-1">
            {category !== "All" ? `No products in "${category}" yet` : "No products found"}
          </p>
          <p className="text-sm text-outline mb-5">
            {products.length === 0
              ? "New digital items will appear here soon."
              : "Try clearing the filter or browsing all products."}
          </p>
          {(products.length > 0 || category !== "All") && (
            <button
              onClick={resetFilters}
              className="px-4 py-2 text-sm font-medium border border-outline-variant text-deep-navy rounded-md hover:bg-surface-container transition-colors"
            >
              View All Products
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <article
              key={product._id}
              className="group bg-white border border-outline-variant/35 rounded-lg overflow-hidden flex flex-col hover:border-deep-navy/40 transition-colors"
            >
              <Link
                href={`/product/${product._id}`}
                className="block relative aspect-[4/3] bg-surface-container overflow-hidden"
              >
                <img
                  src={product.imageUrl}
                  alt={product.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                {product.isNewArrival && (
                  <span className="absolute top-3 left-3 bg-white text-deep-navy text-[11px] font-semibold px-2.5 py-1 rounded-md border border-outline-variant/40">
                    New
                  </span>
                )}
              </Link>

              <div className="p-4 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-outline">
                    {product.category || "Digital"}
                  </span>
                  <span className="text-[11px] text-emerald-700 font-medium">
                    Email Delivery
                  </span>
                </div>

                <Link
                  href={`/product/${product._id}`}
                  className="text-base font-semibold text-deep-navy hover:underline line-clamp-1 mb-1"
                >
                  {product.title}
                </Link>
                {(product.numReviews || 0) > 0 && (
                  <div className="flex items-center gap-1.5 mb-2">
                    <StarDisplay rating={product.rating || 0} />
                    <span className="text-[11px] text-outline">
                      {(product.rating || 0).toFixed(1)} ({product.numReviews})
                    </span>
                  </div>
                )}
                <p className="text-xs text-on-surface-variant line-clamp-2 mb-4 flex-1">
                  {product.description}
                </p>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-outline-variant/25">
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-bold text-deep-navy">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-xs text-outline line-through">
                        ₹{product.originalPrice.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() =>
                      addItem({
                        productId: product._id,
                        title: product.title,
                        price: product.price,
                        imageUrl: product.imageUrl,
                        category: product.category,
                      })
                    }
                    className="inline-flex items-center gap-1.5 bg-deep-navy text-white text-xs font-semibold px-3.5 py-2 rounded-md hover:bg-deep-navy/90 transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Add to Cart
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default function ProductsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <Suspense
        fallback={
          <main className="flex-1 pt-28 px-4 text-center text-sm text-outline">
            Loading catalog...
          </main>
        }
      >
        <ProductsCatalog />
      </Suspense>
      <Footer />
    </div>
  );
}
