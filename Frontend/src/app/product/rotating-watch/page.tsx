"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { 
  ChevronRight, 
  Maximize, 
  Star, 
  StarHalf, 
  Flame, 
  Heart, 
  Truck, 
  ShieldCheck, 
  RefreshCcw, 
  ChevronDown,
  PlusCircle
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function ProductPage() {
  const [activeImage, setActiveImage] = useState(
    "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&q=80&w=800"
  );
  
  const [openAccordion, setOpenAccordion] = useState<string | null>("description");

  const toggleAccordion = (id: string) => {
    setOpenAccordion(openAccordion === id ? null : id);
  };

  const images = [
    "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1542496658-e32a6adcae50?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&q=80&w=800"
  ];

  return (
    <>
      <Navbar />
      <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-16 pt-32">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex text-label-sm text-outline mb-8">
          <ol className="inline-flex items-center space-x-1 md:space-x-3">
            <li className="inline-flex items-center">
              <Link href="/" className="hover:text-deep-navy transition-colors">Home</Link>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 mx-1" />
                <Link href="#" className="hover:text-deep-navy transition-colors">Watches</Link>
              </div>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 mx-1" />
                <Link href="#" className="hover:text-deep-navy transition-colors">Performance</Link>
              </div>
            </li>
            <li aria-current="page">
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 mx-1" />
                <span className="text-deep-navy font-medium">Rotating Watch</span>
              </div>
            </li>
          </ol>
        </nav>

        <div className="flex flex-col lg:flex-row gap-12 lg:gap-24">
          {/* Left Side: Image Gallery */}
          <div className="w-full lg:w-[55%] flex flex-col gap-4">
            <div className="relative w-full aspect-square bg-surface-container-low overflow-hidden rounded-lg">
              <motion.div
                key={activeImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="w-full h-full relative"
              >
                <Image src={activeImage} alt="Main product" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" priority />
              </motion.div>
              <div className="absolute bottom-4 right-4 flex space-x-2">
                <button className="bg-white/80 backdrop-blur p-2 rounded-full text-deep-navy hover:bg-white transition-colors">
                  <Maximize className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            {/* Thumbnail Grid */}
            <div className="grid grid-cols-4 gap-4">
              {images.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`aspect-square relative bg-surface-container-low overflow-hidden border-2 transition-all rounded-lg ${
                    activeImage === img ? "border-deep-navy opacity-100" : "border-transparent hover:border-outline-variant opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image src={img} alt={`Thumbnail ${idx + 1}`} fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Right Side: Product Info */}
          <div className="w-full lg:w-[45%] flex flex-col">
            <div className="flex items-center space-x-3 mb-4">
              <span className="bg-deep-navy text-pure-white font-label-sm text-label-sm px-3 py-1 rounded uppercase tracking-wider">New Arrival</span>
              <span className="text-error font-label-sm text-label-sm flex items-center">
                <Flame className="w-4 h-4 mr-1" /> Selling Fast
              </span>
            </div>

            <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-navy mb-2">The Apex Rotating Watch</h1>
            
            <div className="flex items-center mb-6">
              <div className="flex text-prestige-gold mr-2">
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <StarHalf className="w-4 h-4 fill-current" />
              </div>
              <span className="text-outline font-label-sm text-label-sm underline cursor-pointer hover:text-deep-navy transition-colors">128 Reviews</span>
            </div>

            <div className="flex items-end space-x-4 mb-8">
              <span className="font-headline-md text-headline-md text-deep-navy">$1,250.00</span>
              <span className="text-outline line-through font-body-md text-body-md pb-1">$1,600.00</span>
            </div>

            <div className="bg-surface-container-low p-4 rounded-lg border-l-4 border-prestige-gold mb-8 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="font-label-md text-label-md text-deep-navy">Limited Time Offer</span>
                <span className="font-label-sm text-label-sm text-outline">Ends in:</span>
              </div>
              <div className="flex space-x-2 text-deep-navy font-headline-md">
                <div className="countdown-block">
                  <span>12</span>
                  <span className="font-label-sm text-label-sm text-outline">HRS</span>
                </div>
                <span>:</span>
                <div className="countdown-block">
                  <span>45</span>
                  <span className="font-label-sm text-label-sm text-outline">MIN</span>
                </div>
                <span>:</span>
                <div className="countdown-block">
                  <span className="text-prestige-gold">30</span>
                  <span className="font-label-sm text-label-sm text-outline">SEC</span>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="font-label-md text-label-md text-deep-navy mb-3">Color: <span className="font-body-md text-outline">Crimson Red</span></h3>
              <div className="flex space-x-3">
                <button className="w-10 h-10 rounded-full bg-[#E53935] border-2 border-deep-navy hover-lift"></button>
                <button className="w-10 h-10 rounded-full bg-[#1E88E5] border-2 border-transparent hover:border-outline hover-lift"></button>
                <button className="w-10 h-10 rounded-full bg-[#43A047] border-2 border-transparent hover:border-outline hover-lift"></button>
              </div>
            </div>

            <div className="flex flex-col space-y-4 mb-10">
              <Link href="/login" className="w-full rounded-lg bg-deep-navy text-pure-white font-label-md text-label-md py-4 px-8 hover:bg-opacity-90 transition-all hover-lift flex justify-center items-center">
                Add to Cart
              </Link>
              <button className="w-full rounded-lg border border-deep-navy text-deep-navy bg-transparent font-label-md text-label-md py-4 px-8 hover:bg-surface-container-low transition-colors flex justify-center items-center">
                <Heart className="w-5 h-5 mr-2" /> Add to Wishlist
              </button>
            </div>

            <div className="flex justify-between items-center py-4 border-y border-outline-variant/30 mb-8">
              <div className="flex flex-col items-center text-center space-y-1 w-1/3">
                <Truck className="w-6 h-6 text-deep-navy" />
                <span className="font-label-sm text-label-sm text-outline">Free Global Shipping</span>
              </div>
              <div className="flex flex-col items-center text-center space-y-1 w-1/3 border-l border-outline-variant/30">
                <ShieldCheck className="w-6 h-6 text-deep-navy" />
                <span className="font-label-sm text-label-sm text-outline">2-Year Warranty</span>
              </div>
              <div className="flex flex-col items-center text-center space-y-1 w-1/3 border-l border-outline-variant/30">
                <RefreshCcw className="w-6 h-6 text-deep-navy" />
                <span className="font-label-sm text-label-sm text-outline">30-Day Returns</span>
              </div>
            </div>

            <div className="space-y-4">
              {/* Description */}
              <div className="border-b border-outline-variant/30 pb-4">
                <button 
                  onClick={() => toggleAccordion("description")} 
                  className="w-full flex justify-between items-center text-left focus:outline-none group"
                >
                  <span className="font-label-md text-label-md text-deep-navy">Description</span>
                  <ChevronDown className={`w-5 h-5 text-outline group-hover:text-deep-navy transition-transform ${openAccordion === "description" ? "rotate-180" : ""}`} />
                </button>
                {openAccordion === "description" && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} className="mt-4 font-body-md text-body-md text-on-surface-variant pr-4 overflow-hidden">
                    <p>Engineered for those who demand precision and performance. The Apex features a revolutionary rotating dial mechanism inspired by high-performance automotive engineering. Encased in aerospace-grade titanium, it offers unparalleled durability without compromising on its sleek, modern aesthetic.</p>
                  </motion.div>
                )}
              </div>

              {/* Specifications */}
              <div className="border-b border-outline-variant/30 pb-4">
                <button 
                  onClick={() => toggleAccordion("specs")} 
                  className="w-full flex justify-between items-center text-left focus:outline-none group"
                >
                  <span className="font-label-md text-label-md text-deep-navy">Specifications</span>
                  <ChevronDown className={`w-5 h-5 text-outline group-hover:text-deep-navy transition-transform ${openAccordion === "specs" ? "rotate-180" : ""}`} />
                </button>
                {openAccordion === "specs" && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} className="mt-4 font-body-md text-body-md text-on-surface-variant pr-4 overflow-hidden">
                    <ul className="list-disc pl-5 space-y-2">
                      <li>Material: Aerospace-grade titanium</li>
                      <li>Movement: Automatic rotating dial</li>
                      <li>Water Resistance: 100m</li>
                      <li>Crystal: Sapphire glass</li>
                    </ul>
                  </motion.div>
                )}
              </div>

              {/* Shipping */}
              <div className="border-b border-outline-variant/30 pb-4">
                <button 
                  onClick={() => toggleAccordion("shipping")} 
                  className="w-full flex justify-between items-center text-left focus:outline-none group"
                >
                  <span className="font-label-md text-label-md text-deep-navy">Shipping & Returns</span>
                  <ChevronDown className={`w-5 h-5 text-outline group-hover:text-deep-navy transition-transform ${openAccordion === "shipping" ? "rotate-180" : ""}`} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Frequently Bought Together Section */}
        <section className="mt-24 md:mt-32 border-t border-outline-variant/30 pt-16">
          <h2 className="font-headline-md text-headline-md text-deep-navy mb-8 text-center">Frequently Bought Together</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                img: "https://images.unsplash.com/photo-1620288627223-53302f4e8c74?auto=format&fit=crop&q=80&w=800",
                title: "Signature Watch Roll",
                price: "$120.00"
              },
              {
                img: "https://images.unsplash.com/photo-1610484826967-09c5720778c7?auto=format&fit=crop&q=80&w=800",
                title: "Performance Strap Kit",
                price: "$85.00"
              },
              {
                img: "https://images.unsplash.com/photo-1626289063222-6e2f1e6fdb5a?auto=format&fit=crop&q=80&w=800",
                title: "Premium Care Kit",
                price: "$45.00"
              }
            ].map((item, idx) => (
              <motion.div key={idx} className="flex flex-col group cursor-pointer hover-lift bg-surface rounded-lg p-4">
                <div className="relative w-full aspect-square bg-surface-container-low mb-4 overflow-hidden rounded">
                  <Image src={item.img} alt={item.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-label-md text-label-md text-deep-navy mb-1">{item.title}</h4>
                    <p className="font-body-md text-body-md text-outline">{item.price}</p>
                  </div>
                  <button className="text-deep-navy hover:text-prestige-gold transition-colors">
                    <PlusCircle className="w-6 h-6" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
