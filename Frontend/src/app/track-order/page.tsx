"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check, Package, Truck, MapPin, Home } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function TrackOrderPage() {
  const [isTracking, setIsTracking] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderNumber && email) {
      setIsTracking(true);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  const lineVariants = {
    hidden: { width: "0%" },
    visible: { 
      width: "60%", // Adjust this to change the active progress length
      transition: { duration: 1.5, delay: 0.5 }
    }
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col pt-[88px]">
      <Navbar />
      
      <main className="flex-grow flex flex-col items-center justify-start px-margin-mobile md:px-margin-desktop py-16 md:py-24 max-w-container-max mx-auto w-full">
        
        {/* Track Order Header */}
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="font-display-lg text-headline-lg-mobile md:text-display-lg text-deep-navy mb-4">Track Order</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto">
            Enter your order details below to view the current status and estimated delivery time of your curated selection.
          </p>
        </motion.div>

        {/* Order Lookup Form */}
        <motion.div 
          className="w-full max-w-md bg-surface-container-lowest p-8 rounded-xl ambient-shadow mb-16 border border-outline-variant/30"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <form onSubmit={handleTrack} className="space-y-6">
            <div>
              <label htmlFor="order-number" className="block font-label-md text-label-md text-deep-navy mb-2">Order Number</label>
              <input 
                id="order-number" 
                type="text" 
                placeholder="e.g., LUX-123456" 
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                required
                className="w-full px-4 py-3 border border-outline-variant rounded focus:outline-none focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors bg-surface font-body-md text-body-md text-on-surface" 
              />
            </div>
            <div>
              <label htmlFor="email-address" className="block font-label-md text-label-md text-deep-navy mb-2">Email Address</label>
              <input 
                id="email-address" 
                type="email" 
                placeholder="Enter email used for order" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border border-outline-variant rounded focus:outline-none focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors bg-surface font-body-md text-body-md text-on-surface" 
              />
            </div>
            <button 
              type="submit" 
              className="w-full bg-deep-navy text-pure-white font-label-md text-label-md py-4 rounded hover:opacity-90 hover-lift transition-all duration-300 shadow-sm"
            >
              Track Shipment
            </button>
          </form>
        </motion.div>

        {/* Visual Shipment Progress Timeline */}
        {isTracking && (
          <motion.div 
            className="w-full max-w-4xl mx-auto mt-8 mb-24"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={itemVariants} className="text-center mb-16">
              <h2 className="font-headline-md text-headline-md text-deep-navy">Order #{orderNumber || "LUX-123456"}</h2>
              <p className="font-body-md text-body-md text-on-surface-variant mt-2">Estimated Delivery: Thursday, Oct 24</p>
            </motion.div>

            <div className="relative flex items-start justify-between px-4 md:px-0">
              {/* Connecting Line Base */}
              <div className="absolute left-0 top-5 transform -translate-y-1/2 w-full h-1 bg-surface-variant z-0"></div>
              
              {/* Connecting Line Active Progress */}
              <motion.div 
                className="absolute left-0 top-5 transform -translate-y-1/2 h-1 bg-deep-navy z-0"
                variants={lineVariants}
              ></motion.div>

              {/* Step 1: Order Placed */}
              <motion.div variants={itemVariants} className="relative z-10 flex flex-col items-center w-1/5">
                <div className="w-10 h-10 rounded-full bg-deep-navy text-pure-white flex items-center justify-center border-4 border-background shadow-sm transition-transform hover:scale-110">
                  <Check className="w-5 h-5" />
                </div>
                <span className="mt-4 font-label-md text-[10px] md:text-label-md text-deep-navy text-center">Order Placed</span>
                <span className="mt-1 font-label-sm text-[9px] md:text-label-sm text-on-surface-variant text-center">Oct 18, 10:00 AM</span>
              </motion.div>

              {/* Step 2: Processing */}
              <motion.div variants={itemVariants} className="relative z-10 flex flex-col items-center w-1/5">
                <div className="w-10 h-10 rounded-full bg-deep-navy text-pure-white flex items-center justify-center border-4 border-background shadow-sm transition-transform hover:scale-110">
                  <Package className="w-5 h-5" />
                </div>
                <span className="mt-4 font-label-md text-[10px] md:text-label-md text-deep-navy text-center">Processing</span>
                <span className="mt-1 font-label-sm text-[9px] md:text-label-sm text-on-surface-variant text-center">Oct 19, 2:30 PM</span>
              </motion.div>

              {/* Step 3: Shipped */}
              <motion.div variants={itemVariants} className="relative z-10 flex flex-col items-center w-1/5">
                <div className="w-10 h-10 rounded-full bg-deep-navy text-pure-white flex items-center justify-center border-4 border-background shadow-sm transition-transform hover:scale-110">
                  <Truck className="w-5 h-5" />
                </div>
                <span className="mt-4 font-label-md text-[10px] md:text-label-md text-deep-navy text-center">Shipped</span>
                <span className="mt-1 font-label-sm text-[9px] md:text-label-sm text-on-surface-variant text-center">Oct 20, 9:15 AM</span>
              </motion.div>

              {/* Step 4: Out for Delivery (Current Step) */}
              <motion.div variants={itemVariants} className="relative z-10 flex flex-col items-center w-1/5">
                <motion.div 
                  className="w-10 h-10 rounded-full bg-pure-white border-4 border-deep-navy text-deep-navy flex items-center justify-center shadow-md relative"
                  animate={{ boxShadow: ["0px 0px 0px 0px rgba(15,42,92,0.4)", "0px 0px 0px 10px rgba(15,42,92,0)"] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <MapPin className="w-5 h-5" />
                </motion.div>
                <span className="mt-4 font-label-md text-[10px] md:text-label-md text-deep-navy font-bold text-center">Out for Delivery</span>
                <span className="mt-1 font-label-sm text-[9px] md:text-label-sm text-deep-navy font-medium text-center">Expected Today</span>
              </motion.div>

              {/* Step 5: Delivered */}
              <motion.div variants={itemVariants} className="relative z-10 flex flex-col items-center w-1/5">
                <div className="w-10 h-10 rounded-full bg-surface-variant text-outline flex items-center justify-center border-4 border-background">
                  <Home className="w-5 h-5" />
                </div>
                <span className="mt-4 font-label-md text-[10px] md:text-label-md text-outline text-center">Delivered</span>
                <span className="mt-1 font-label-sm text-[9px] md:text-label-sm text-surface-variant text-center opacity-0">TBD</span>
              </motion.div>
            </div>
          </motion.div>
        )}
      </main>

      <Footer />
    </div>
  );
}
