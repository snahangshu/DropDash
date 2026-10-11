"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Heart, Award, ShieldCheck, Truck } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import api from "@/services/api";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    api.get("/products")
      .then(res => setProducts(res.data))
      .catch(err => console.error("Error fetching products:", err));
  }, []);
  return (
    <>
      <Navbar />
      <main className="flex-grow pt-20">
        <section className="relative w-full h-screen flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <video
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover opacity-90"
            >
              <source src="/video.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            <div className="absolute inset-0 bg-gradient-to-t from-deep-navy/90 via-deep-navy/40 to-transparent"></div>
          </div>
        </section>

        {/* Curated Collections (Bento Grid) */}
        <section className="py-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="font-headline-lg text-headline-lg text-deep-navy mb-4">Curated Collections</h2>
            <div className="w-16 h-1 bg-prestige-gold mx-auto"></div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-auto md:h-[600px]">
            {/* Large Item */}
            <Link href="#" className="md:col-span-2 md:row-span-2 relative group overflow-hidden bg-surface-container-low rounded-lg hover-lift">
              <div className="absolute inset-0 bg-deep-navy/20 group-hover:bg-deep-navy/40 transition-colors duration-500 z-10"></div>
              <Image
                src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=1000"
                alt="Modern Living"
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transform group-hover:scale-105 transition-transform duration-700 ease-in-out"
              />
              <div className="absolute bottom-8 left-8 z-20">
                <h3 className="font-headline-md text-headline-md text-pure-white mb-2">Modern Living</h3>
                <p className="font-body-md text-body-md text-surface-variant flex items-center gap-2 group-hover:text-prestige-gold transition-colors">
                  Explore Collection <ArrowRight className="w-4 h-4" />
                </p>
              </div>
            </Link>

            {/* Small Item 1 */}
            <Link href="#" className="relative group overflow-hidden bg-surface-container-low rounded-lg hover-lift min-h-[250px]">
              <div className="absolute inset-0 bg-deep-navy/20 group-hover:bg-deep-navy/40 transition-colors duration-500 z-10"></div>
              <Image
                src="https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&q=80&w=600"
                alt="Artisan Craft"
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transform group-hover:scale-105 transition-transform duration-700 ease-in-out"
              />
              <div className="absolute bottom-6 left-6 z-20">
                <h3 className="font-headline-md text-headline-md text-pure-white mb-1">Artisan Craft</h3>
              </div>
            </Link>

            {/* Small Item 2 */}
            <Link href="#" className="relative group overflow-hidden bg-surface-container-low rounded-lg hover-lift min-h-[250px]">
              <div className="absolute inset-0 bg-deep-navy/20 group-hover:bg-deep-navy/40 transition-colors duration-500 z-10"></div>
              <Image
                src="https://images.unsplash.com/photo-1491933382434-500287f9b54b?auto=format&fit=crop&q=80&w=600"
                alt="Tech Essentials"
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transform group-hover:scale-105 transition-transform duration-700 ease-in-out"
              />
              <div className="absolute bottom-6 left-6 z-20">
                <h3 className="font-headline-md text-headline-md text-pure-white mb-1">Tech Essentials</h3>
              </div>
            </Link>
          </div>
        </section>

        {/* Trending Now */}
        <section className="py-24 bg-surface-container-lowest">
          <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto mb-12 flex justify-between items-end">
            <div>
              <h2 className="font-headline-lg text-headline-lg text-deep-navy mb-4">Trending Now</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">Discover what&apos;s capturing attention this week.</p>
            </div>
            <Link href="/products" className="hidden md:flex items-center gap-2 font-label-md text-label-md text-deep-navy hover:text-prestige-gold transition-colors">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex overflow-x-auto gap-8 px-margin-mobile md:px-margin-desktop pb-8 no-scrollbar snap-x">
            {products.length > 0 ? (
              products.map((item, idx) => (
                <motion.div
                  key={idx}
                  className="snap-start shrink-0 w-72 md:w-80 group cursor-pointer"
                >
                  <Link href={`/product/${item._id}`} className="block w-full h-96 mb-4 overflow-hidden bg-surface-container rounded hover-lift relative">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute top-4 right-4 bg-pure-white/90 backdrop-blur rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-sm hover:text-prestige-gold">
                      <Heart className="w-5 h-5" />
                    </div>
                  </Link>
                  <div className="text-left">
                    <p className="font-label-sm text-label-sm text-outline mb-1 uppercase tracking-wider">Product</p>
                    <h4 className="font-headline-md text-headline-md text-deep-navy mb-2 truncate">{item.title}</h4>
                    <p className="font-body-md text-body-md text-on-surface-variant">${item.price.toFixed(2)}</p>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="w-full text-center py-12 text-outline-variant">
                No products found. Add some from the Admin Panel!
              </div>
            )}
          </div>
          <div className="px-margin-mobile mt-8 md:hidden text-center">
            <Link href="/products" className="inline-flex items-center gap-2 font-label-md text-label-md text-deep-navy border border-deep-navy px-6 py-3 rounded hover:bg-deep-navy hover:text-pure-white transition-colors">
              View All
            </Link>
          </div>
        </section>

        {/* Trust & Quality */}
        <section className="py-24 px-margin-mobile md:px-margin-desktop bg-surface">
          <div className="max-w-container-max mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
              <motion.div whileHover={{ scale: 1.05 }} className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-6 text-deep-navy">
                  <Award className="w-8 h-8" />
                </div>
                <h3 className="font-headline-md text-headline-md text-deep-navy mb-3">Uncompromising Quality</h3>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-xs">We source only the finest materials, ensuring every item meets our rigorous standards for excellence.</p>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-6 text-deep-navy">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h3 className="font-headline-md text-headline-md text-deep-navy mb-3">Secure Experience</h3>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-xs">Your privacy and security are paramount. Enjoy a seamless and protected shopping journey.</p>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-6 text-deep-navy">
                  <Truck className="w-8 h-8" />
                </div>
                <h3 className="font-headline-md text-headline-md text-deep-navy mb-3">White Glove Delivery</h3>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-xs">Experience premium unboxing with our expedited, carefully handled shipping services globally.</p>
              </motion.div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
