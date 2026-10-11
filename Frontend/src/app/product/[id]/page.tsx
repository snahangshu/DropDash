"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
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
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { X, Phone, Lock } from "lucide-react";

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [activeImage, setActiveImage] = useState("");
  const [openAccordion, setOpenAccordion] = useState<string | null>("description");

  const { userInfo, login } = useAuth();
  
  // Auth Modal State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authStep, setAuthStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      const res = await api.get(`/products/${id}`);
      
      // Sanitize data in case of accidental quotes or parentheses during data entry
      const sanitizeUrl = (url: string) => url ? url.replace(/^[\s\(\['"]+|[\s\)\]'"]+$/g, '') : '';
      
      const sanitizedProduct = {
        ...res.data,
        imageUrl: sanitizeUrl(res.data.imageUrl),
        images: (res.data.images || []).map(sanitizeUrl).filter(Boolean)
      };

      setProduct(sanitizedProduct);
      setActiveImage(sanitizedProduct.imageUrl); // Default to main image
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  const toggleAccordion = (id: string) => {
    setOpenAccordion(openAccordion === id ? null : id);
  };

  const handleCheckout = () => {
    if (!userInfo) {
      setShowAuthModal(true);
      return;
    }
    proceedToCheckout();
  };

  const proceedToCheckout = () => {
    localStorage.setItem('checkoutProductId', product._id);
    router.push('/checkout');
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      await api.post('/users/send-otp', { phone });
      setAuthStep('OTP');
    } catch (err: any) {
      setAuthError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await api.post('/users/verify-otp', { phone, otp });
      login(res.data);
      setShowAuthModal(false);
      proceedToCheckout();
    } catch (err: any) {
      setAuthError(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setAuthLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center font-bold text-deep-navy">Loading...</div>;
  }

  if (!product) {
    return <div className="min-h-screen flex items-center justify-center font-bold text-error">Product not found</div>;
  }

  // Combine main imageUrl with gallery images
  const gallery = [product.imageUrl, ...(product.images || [])];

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
                <Link href="#" className="hover:text-deep-navy transition-colors">Products</Link>
              </div>
            </li>
            <li aria-current="page">
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 mx-1" />
                <span className="text-deep-navy font-medium">{product.title}</span>
              </div>
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 w-full">
          {/* Left Side: Image Gallery */}
          <div className="lg:col-span-7 flex flex-col gap-4 w-full">
            <div className="relative w-full aspect-square bg-surface-container-low overflow-hidden rounded-lg">
              <motion.div
                key={activeImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="w-full h-full relative"
              >
                {activeImage && (
                  <Image src={activeImage} alt={product.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" priority />
                )}
              </motion.div>
              <div className="absolute bottom-4 right-4 flex space-x-2">
                <button className="bg-white/80 backdrop-blur p-2 rounded-full text-deep-navy hover:bg-white transition-colors">
                  <Maximize className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            {/* Thumbnail Grid */}
            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {gallery.map((img, idx) => (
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
            )}
          </div>

          {/* Right Side: Product Info */}
          <div className="lg:col-span-5 flex flex-col w-full">
            <div className="flex items-center space-x-3 mb-4">
              {product.isNewArrival && (
                <span className="bg-deep-navy text-pure-white font-label-sm text-label-sm px-3 py-1 rounded uppercase tracking-wider">New Arrival</span>
              )}
              {product.isSellingFast && (
                <span className="text-error font-label-sm text-label-sm flex items-center">
                  <Flame className="w-4 h-4 mr-1" /> Selling Fast
                </span>
              )}
            </div>

            <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-deep-navy mb-2">{product.title}</h1>
            
            <div className="flex items-center mb-6">
              <div className="flex text-prestige-gold mr-2">
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <StarHalf className="w-4 h-4 fill-current" />
              </div>
              <span className="text-outline font-label-sm text-label-sm underline cursor-pointer hover:text-deep-navy transition-colors">4.8 / 5</span>
            </div>

            <div className="flex items-end space-x-4 mb-8">
              <span className="font-headline-md text-headline-md text-deep-navy">${product.price.toFixed(2)}</span>
              {product.originalPrice && (
                <span className="text-outline line-through font-body-md text-body-md pb-1">${product.originalPrice.toFixed(2)}</span>
              )}
            </div>

            {product.colors && product.colors.length > 0 && (
              <div className="mb-8">
                <h3 className="font-label-md text-label-md text-deep-navy mb-3">Available Colors</h3>
                <div className="flex space-x-3">
                  {product.colors.map((color: string, idx: number) => {
                    const isHex = color.startsWith('#');
                    return (
                      <button 
                        key={idx}
                        title={color}
                        className={`w-10 h-10 rounded-full border-2 border-transparent hover:border-outline hover-lift shadow-sm ${!isHex ? 'bg-surface-variant text-xs flex items-center justify-center font-bold' : ''}`}
                        style={isHex ? { backgroundColor: color } : {}}
                      >
                        {!isHex && color.substring(0, 2).toUpperCase()}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-col space-y-4 mb-10">
              <button 
                onClick={handleCheckout} 
                disabled={product.stock <= 0}
                className={`w-full rounded-lg font-label-md text-label-md py-4 px-8 flex justify-center items-center transition-all ${
                  product.stock > 0 
                    ? "bg-deep-navy text-pure-white hover:bg-opacity-90 hover-lift" 
                    : "bg-surface-variant text-outline cursor-not-allowed"
                }`}
              >
                {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
              </button>
              {product.stock > 0 && product.stock <= 5 && (
                <p className="text-center text-sm font-bold text-error">Only {product.stock} left in stock - order soon!</p>
              )}
              {product.stock > 5 && (
                <p className="text-center text-sm font-bold text-green-600">In Stock: {product.stock} units</p>
              )}
              <button className="w-full rounded-lg border border-deep-navy text-deep-navy bg-transparent font-label-md text-label-md py-4 px-8 hover:bg-surface-container-low transition-colors flex justify-center items-center">
                <Heart className="w-5 h-5 mr-2" /> Add to Wishlist
              </button>
            </div>

            <div className="flex justify-between items-center py-4 border-y border-outline-variant/30 mb-8">
              <div className="flex flex-col items-center text-center space-y-1 w-1/3">
                <Truck className="w-6 h-6 text-deep-navy" />
                <span className="font-label-sm text-label-sm text-outline">Digital Delivery</span>
              </div>
              <div className="flex flex-col items-center text-center space-y-1 w-1/3 border-l border-outline-variant/30">
                <ShieldCheck className="w-6 h-6 text-deep-navy" />
                <span className="font-label-sm text-label-sm text-outline">Secure File</span>
              </div>
              <div className="flex flex-col items-center text-center space-y-1 w-1/3 border-l border-outline-variant/30">
                <RefreshCcw className="w-6 h-6 text-deep-navy" />
                <span className="font-label-sm text-label-sm text-outline">Lifetime Access</span>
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
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} className="mt-4 font-body-md text-body-md text-on-surface-variant pr-4 overflow-hidden whitespace-pre-wrap">
                    <p>{product.description}</p>
                  </motion.div>
                )}
              </div>

              {/* Specifications */}
              {product.specifications && product.specifications.length > 0 && (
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
                        {product.specifications.map((spec: string, idx: number) => (
                          <li key={idx}>{spec}</li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {/* Phone Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-navy/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-pure-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden relative"
          >
            <button 
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-outline hover:text-deep-navy transition-colors z-10"
            >
              <X className="w-6 h-6" />
            </button>
            
            <div className="p-8">
              <div className="text-center mb-8">
                <h2 className="font-headline-md text-2xl text-deep-navy mb-2">
                  {authStep === 'PHONE' ? 'Sign In or Register' : 'Verify Your Number'}
                </h2>
                <p className="text-outline text-sm">
                  {authStep === 'PHONE' 
                    ? 'Enter your mobile number to checkout securely.' 
                    : `We sent a 6-digit code to ${phone}.`}
                </p>
                {authStep === 'OTP' && (
                  <p className="text-xs text-prestige-gold mt-1 font-bold">Hint: Use 123456</p>
                )}
              </div>

              {authError && (
                <div className="bg-error/10 text-error p-3 rounded-lg text-sm text-center font-bold mb-6">
                  {authError}
                </div>
              )}

              {authStep === 'PHONE' ? (
                <form onSubmit={handleSendOtp} className="space-y-6">
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-outline" />
                    <input 
                      type="tel" 
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full pl-12 pr-4 py-4 bg-surface-container-low border border-surface-variant rounded-xl focus:border-deep-navy focus:ring-1 focus:ring-deep-navy outline-none transition-all font-body-md"
                    />
                  </div>
                  <button 
                    type="submit" 
                    disabled={authLoading}
                    className="w-full bg-deep-navy text-pure-white font-bold py-4 rounded-xl hover:bg-opacity-90 transition-all disabled:opacity-50"
                  >
                    {authLoading ? 'Sending...' : 'Continue with Phone'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-6">
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-outline" />
                    <input 
                      type="text" 
                      required
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="Enter 6-digit OTP"
                      className="w-full pl-12 pr-4 py-4 bg-surface-container-low border border-surface-variant rounded-xl focus:border-deep-navy focus:ring-1 focus:ring-deep-navy outline-none transition-all font-body-md text-center tracking-widest text-lg"
                    />
                  </div>
                  <button 
                    type="submit" 
                    disabled={authLoading}
                    className="w-full bg-deep-navy text-pure-white font-bold py-4 rounded-xl hover:bg-opacity-90 transition-all disabled:opacity-50"
                  >
                    {authLoading ? 'Verifying...' : 'Verify & Checkout'}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setAuthStep('PHONE')}
                    className="w-full text-center text-sm font-bold text-outline hover:text-deep-navy transition-colors"
                  >
                    Change Phone Number
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
