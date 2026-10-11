"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { 
  ChevronRight, 
  ChevronLeft,
  ChevronDown,
  Search, 
  Check, 
  Star, 
  StarHalf, 
  Heart
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function ProductsPage() {
  const products = [
    {
      id: 1,
      title: "Tulsi Silver Oxidized Jhumka Earrings",
      price: "$45.00",
      image: "https://lh3.googleusercontent.com/aida/AP1WRLsbZikLzIlFntaI5ggHSXuz6iTDHCbGIU2o46bGuz5YfZAVGrVXIz1pr7znyfcOTkNcEht38Wa1IXHn4W8trIxRWilhSryus5q94W6N9t1ZEa7LHs0aiFfJJgl82aWLfyTf2wJDIkUM2anW-Dc2lEB_G5adP6VvLXMJXrDVUASguSf5jqr7zbNPvV4yUScmy9mJIpMHGFogjIDyUj_qaHKU_JI2wXyNqgzQSxllyv3oiIkjBospu7cIdyhQ",
      desc: "Intricate silver detailing with traditional motifs, perfect for festive occasions.",
      rating: 4.5,
      reviews: 128,
      badge: "Bestseller",
      badgeColor: "bg-pure-white text-deep-navy",
    },
    {
      id: 2,
      title: "Pro Wireless Earbuds ANC",
      price: "$249.00",
      image: "https://lh3.googleusercontent.com/aida/AP1WRLurzdkyWwFzPEAJap9znm0MsVzxeXGVOWTIfPDShnrnTXNnOuiTcx7sPAO0MtJC6TQQGb6ftNGtfevBjwSn3s92izBS2OWsm1FWZDcsJBfWUW_hFvVPZJTiFm2gd7Z6td4QNss5uvNsOHIlTL0YtPXtLlQYgS4QeamegLeZtfUsg0obYDiH9VjZKAS5xxhBX7gN-uulYDZU5Wl5O-shGZktuETgnKSAALbGJCPuAngM-N1_Qk6wew6wAAve",
      desc: "Active noise cancellation with premium acoustic performance and sleek white charging case.",
      rating: 5,
      reviews: 452,
    },
    {
      id: 3,
      title: "24k Gold Statement Chain",
      price: "$1,250.00",
      image: "https://lh3.googleusercontent.com/aida/AP1WRLtgf-1cN94I6eilMiESFrPITDiuF0S-mwU0yz1UAnmfUnztWOGZ9E6ZzhMzVrf510r9aI7QBisNm59dR1lkEfPzV9fLARndMMQ_h9aYrHH0dE0KnTHJswdWY8xCjpqHQRDyFkOAzHeiRmZ7GrodFvvcVw2mEX0kD837xZSG8-WizeI8Xksk9c0MQLAiDZaC3xcp7mOWQmR9U8yzb8x37VBBPHz_OCDFts6BYWi4sLwL6z254Wqn-FRq_9Bl",
      desc: "Heavyweight textured gold links forming a classic, bold statement piece.",
      rating: 4,
      reviews: 24,
      badge: "Premium",
      badgeColor: "bg-deep-navy text-pure-white",
    },
    {
      id: 4,
      title: "OnePlus Bullets Wireless Z2",
      price: "$39.99",
      oldPrice: "$47.00",
      image: "https://lh3.googleusercontent.com/aida/AP1WRLuFQRFNoo0_aELqGmc-h3UWPvINfjbKfpC-NCzkhrcKtAwTQPzU4SWAT34axduqHB9IQSLNcCqxfVvE_Q-SBNG1dIP3JOvXMMJtMcxmtCUMjHhsQYEmxoVBJybP9vQlRBUdisBySSu7fhN9iZn9e3OSuPWZcn88X0ys7-6SO3j0sGtu7OPnumSkGKmZLEoQgBnfMrYO74cRAvMtKbEVRHUP-TTMmfBNap3BAhHZiL4LAkwrCsbd9eenr2c",
      desc: "Neckband style wireless earphones with ANC, long battery life, and fast charging.",
      rating: 4.5,
      reviews: 892,
      badge: "-15%",
      badgeColor: "bg-error text-pure-white",
    },
    {
      id: 5,
      title: "Classic Leather Tote",
      price: "$285.00",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCYgKR92Bb2vWv0eIZSlFvSvbSeqKKiSui4tGwe973sgZbpFNWMaxJwPcxusditGQTQgVfwHqULcB6Vhf8wy4HH2hJplFD3Mm9hzVWqYfWt0qtlGl52d9drvQgbw56IAynepJLSQEJo-2DRz8FEP1mzIcMwiepU9YDn-nyv3GCrNR1XgjrUCdIG7eN06O9siaIlrwYmz1rb-XbMk8mXYuFuJdkFUemFCLKkFUlumhx287wHRL9eH9I-FA",
      desc: "Italian full-grain leather everyday tote with minimalist hardware.",
      rating: 4,
      reviews: 56,
    },
    {
      id: 6,
      title: "Automatic Chronograph",
      price: "$890.00",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuARsG865tXn0Yl0e4LDXP3hNrb2CT-Vl1fNDye0VOZ27QqHjKp_KIFnNXTCjq_GtajFnxJNC8v0IMdC_mLJPl7m6tpAlaXn8FAKF1bVJGocADUDhvtwLYzCECU2IH9QAf9eyn51g2GBpix5jBefr2KJNs3uvjkrz5ZnDxUg3215nmAUIgZfBLviIHBP_8Tpqy18XAGazEQHJvLloszswZO1tzV7But5WZlsNtS_kABQ-qCA7wivgDOzYg",
      desc: "Precision engineered mechanical timepiece with sapphire crystal face.",
      rating: 5,
      reviews: 214,
    }
  ];

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars.push(<Star key={i} className="w-4 h-4 fill-current text-prestige-gold" />);
      } else if (i === Math.ceil(rating) && !Number.isInteger(rating)) {
        stars.push(<StarHalf key={i} className="w-4 h-4 fill-current text-prestige-gold" />);
      } else {
        stars.push(<Star key={i} className="w-4 h-4 text-outline-variant" />);
      }
    }
    return stars;
  };

  return (
    <>
      <Navbar />
      <main className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-12 pt-32">
        {/* Page Header & Banner */}
        <div className="mb-12">
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-navy mb-4">Curated Collection</h1>
          
          {/* New Arrivals Banner */}
          <div className="relative w-full h-48 md:h-64 rounded-xl overflow-hidden bg-deep-navy flex items-center mb-8 shadow-[0px_10px_30px_rgba(15,42,92,0.08)]">
            <div 
              className="absolute inset-0 opacity-40 mix-blend-overlay bg-cover bg-center" 
              style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuB38Evv2CIO_mdiPZb1i8U-Wq07XfwCWESCnfLCX7Wefvmv9v_O-H36cgIknmmfL42VmgTBU806QZD-f5b_4EreQw48J84EpUhxlVdKu2RcZfmW13aGZVlGnddlqyL4vaE8ArU5cG2W-SmTQKOUbVfOdqi5ETXJB9Z3xRrWQRmCjH25wQ8LWRE1WkQeZoWhWFr_1-KMXmfW88GEl_OBG02GS6aR45GLNmpwgxDTokL3vWJzjVXVhYVnrg')" }}
            ></div>
            <div className="relative z-10 px-8 md:px-12 w-full md:w-2/3">
              <span className="inline-block px-3 py-1 bg-prestige-gold/20 text-prestige-gold font-label-sm text-label-sm uppercase tracking-wider rounded mb-3 border border-prestige-gold/30">Just Arrived</span>
              <h2 className="font-headline-md text-headline-md text-pure-white mb-2">The Autumn Edit</h2>
              <p className="font-body-md text-body-md text-pure-white/80 mb-6 max-w-md">Discover our latest curation of premium essentials, designed for the discerning individual.</p>
              <button className="bg-pure-white text-deep-navy font-label-md text-label-md px-6 py-2 rounded hover:bg-surface-container-high transition-colors">Explore Now</button>
            </div>
          </div>

          {/* Breadcrumbs & Sort */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center py-4 border-b border-outline-variant/30">
            <div className="flex items-center text-on-surface-variant font-label-sm text-label-sm mb-4 md:mb-0">
              <Link href="/" className="hover:text-deep-navy transition-colors">Home</Link>
              <ChevronRight className="w-4 h-4 mx-2" />
              <span className="text-deep-navy font-medium">Shop All</span>
            </div>
            
            <div className="flex items-center space-x-4 w-full md:w-auto justify-between md:justify-end">
              <span className="font-label-sm text-label-sm text-on-surface-variant">Showing 24 of 156 products</span>
              <div className="relative group">
                <button className="flex items-center space-x-2 font-label-md text-label-md text-deep-navy bg-surface-container-low px-4 py-2 rounded border border-outline-variant/30 hover:border-deep-navy transition-colors">
                  <span>Sort by: Featured</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-gutter">
          {/* Sidebar Filters */}
          <aside className="w-full lg:w-1/4 flex-shrink-0">
            <div className="bg-pure-white rounded-xl p-6 border border-outline-variant/20 sticky top-24">
              <h3 className="font-headline-md text-headline-md text-deep-navy mb-6 pb-4 border-b border-outline-variant/30">Filters</h3>
              
              {/* Category Filter */}
              <div className="mb-6">
                <h4 className="font-label-md text-label-md text-deep-navy mb-3 uppercase tracking-wider">Categories</h4>
                <ul className="space-y-3 font-body-md text-body-md text-on-surface-variant">
                  <li>
                    <label className="flex items-center space-x-3 cursor-pointer group">
                      <div className="w-5 h-5 border border-outline-variant rounded flex items-center justify-center group-hover:border-deep-navy bg-deep-navy text-pure-white transition-colors">
                        <Check className="w-3 h-3" />
                      </div>
                      <span className="group-hover:text-deep-navy transition-colors font-medium text-deep-navy">All Products</span>
                    </label>
                  </li>
                  <li>
                    <label className="flex items-center space-x-3 cursor-pointer group">
                      <div className="w-5 h-5 border border-outline-variant rounded flex items-center justify-center group-hover:border-deep-navy transition-colors"></div>
                      <span className="group-hover:text-deep-navy transition-colors">Jewelry & Accessories</span>
                      <span className="ml-auto text-on-surface-variant/50 text-sm">(42)</span>
                    </label>
                  </li>
                  <li>
                    <label className="flex items-center space-x-3 cursor-pointer group">
                      <div className="w-5 h-5 border border-outline-variant rounded flex items-center justify-center group-hover:border-deep-navy transition-colors"></div>
                      <span className="group-hover:text-deep-navy transition-colors">Premium Electronics</span>
                      <span className="ml-auto text-on-surface-variant/50 text-sm">(18)</span>
                    </label>
                  </li>
                  <li>
                    <label className="flex items-center space-x-3 cursor-pointer group">
                      <div className="w-5 h-5 border border-outline-variant rounded flex items-center justify-center group-hover:border-deep-navy transition-colors"></div>
                      <span className="group-hover:text-deep-navy transition-colors">Home Decor</span>
                      <span className="ml-auto text-on-surface-variant/50 text-sm">(56)</span>
                    </label>
                  </li>
                </ul>
              </div>

              {/* Price Filter */}
              <div className="mb-6">
                <h4 className="font-label-md text-label-md text-deep-navy mb-3 uppercase tracking-wider">Price Range</h4>
                <div className="flex items-center space-x-2 mb-4">
                  <input type="text" placeholder="$Min" className="w-full bg-surface-container-low border border-outline-variant/50 rounded px-3 py-2 text-sm focus:border-deep-navy focus:ring-0" />
                  <span className="text-on-surface-variant">-</span>
                  <input type="text" placeholder="$Max" className="w-full bg-surface-container-low border border-outline-variant/50 rounded px-3 py-2 text-sm focus:border-deep-navy focus:ring-0" />
                </div>
                <button className="w-full bg-surface-container-high text-deep-navy font-label-md text-label-md py-2 rounded hover:bg-surface-dim transition-colors border border-outline-variant/30">Apply Price</button>
              </div>

              {/* Rating Filter */}
              <div>
                <h4 className="font-label-md text-label-md text-deep-navy mb-3 uppercase tracking-wider">Minimum Rating</h4>
                <ul className="space-y-2 font-body-md text-body-md text-on-surface-variant">
                  <li>
                    <label className="flex items-center space-x-3 cursor-pointer group">
                      <input type="radio" name="rating" className="text-deep-navy focus:ring-deep-navy border-outline-variant" />
                      <div className="flex items-center">
                        {renderStars(5)}
                      </div>
                    </label>
                  </li>
                  <li>
                    <label className="flex items-center space-x-3 cursor-pointer group">
                      <input type="radio" name="rating" className="text-deep-navy focus:ring-deep-navy border-outline-variant" />
                      <div className="flex items-center">
                        {renderStars(4)}
                        <span className="ml-2 text-sm text-on-surface-variant">& Up</span>
                      </div>
                    </label>
                  </li>
                  <li>
                    <label className="flex items-center space-x-3 cursor-pointer group">
                      <input type="radio" name="rating" className="text-deep-navy focus:ring-deep-navy border-outline-variant" />
                      <div className="flex items-center">
                        {renderStars(3)}
                        <span className="ml-2 text-sm text-on-surface-variant">& Up</span>
                      </div>
                    </label>
                  </li>
                </ul>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="w-full lg:w-3/4">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-10">
              {products.map((product) => (
                <div key={product.id} className="group relative flex flex-col bg-pure-white rounded-xl overflow-hidden hover:-translate-y-1 transition-transform duration-300 shadow-sm hover:shadow-[0px_10px_30px_rgba(15,42,92,0.08)]">
                  <div className="relative aspect-[4/5] bg-surface-container-low overflow-hidden flex items-center justify-center p-4">
                    <Image 
                      src={product.image} 
                      alt={product.title} 
                      fill 
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" 
                      className="object-contain object-center group-hover:scale-105 transition-transform duration-500" 
                    />
                    
                    {product.badge && (
                      <div className="absolute top-4 left-4 flex flex-col gap-2">
                        <span className={`${product.badgeColor} font-label-sm text-[10px] uppercase font-bold px-2 py-1 rounded shadow-sm`}>
                          {product.badge}
                        </span>
                      </div>
                    )}
                    
                    <div className="absolute inset-0 bg-deep-navy/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
                      <Link href="/product/rotating-watch" className="bg-pure-white text-deep-navy font-label-md text-label-md px-8 py-3 rounded-full shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 hover:bg-deep-navy hover:text-pure-white border border-transparent hover:border-pure-white/20">
                        Quick View
                      </Link>
                    </div>
                    
                    <button className="absolute top-4 right-4 w-8 h-8 bg-pure-white rounded-full flex items-center justify-center text-on-surface-variant hover:text-prestige-gold shadow-sm opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <Heart className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="p-5 flex flex-col flex-grow text-left">
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <h3 className="font-label-md text-label-md text-deep-navy font-semibold line-clamp-2 flex-grow">{product.title}</h3>
                      <div className="flex flex-col items-end flex-shrink-0">
                        <span className={`${product.oldPrice ? 'text-error' : 'text-deep-navy'} font-label-md text-label-md font-bold`}>{product.price}</span>
                        {product.oldPrice && <span className="text-[11px] text-on-surface-variant line-through">{product.oldPrice}</span>}
                      </div>
                    </div>
                    <p className="font-body-md text-[13px] text-on-surface-variant line-clamp-2 mb-3">{product.desc}</p>
                    
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center">
                        {renderStars(product.rating)}
                        <span className="ml-1 text-[12px] text-on-surface-variant font-medium">({product.reviews})</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-16 flex justify-center">
              <nav className="flex items-center space-x-2">
                <button className="w-10 h-10 rounded-full border border-outline-variant/50 flex items-center justify-center text-on-surface-variant hover:border-deep-navy hover:text-deep-navy transition-colors disabled:opacity-50 disabled:cursor-not-allowed" disabled>
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button className="w-10 h-10 rounded-full bg-deep-navy text-pure-white font-label-md flex items-center justify-center">1</button>
                <button className="w-10 h-10 rounded-full border border-outline-variant/50 text-on-surface-variant hover:border-deep-navy hover:text-deep-navy font-label-md flex items-center justify-center transition-colors">2</button>
                <button className="w-10 h-10 rounded-full border border-outline-variant/50 text-on-surface-variant hover:border-deep-navy hover:text-deep-navy font-label-md flex items-center justify-center transition-colors">3</button>
                <span className="text-on-surface-variant px-2">...</span>
                <button className="w-10 h-10 rounded-full border border-outline-variant/50 text-on-surface-variant hover:border-deep-navy hover:text-deep-navy font-label-md flex items-center justify-center transition-colors">8</button>
                <button className="w-10 h-10 rounded-full border border-outline-variant/50 flex items-center justify-center text-on-surface-variant hover:border-deep-navy hover:text-deep-navy transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
