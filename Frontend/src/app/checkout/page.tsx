"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/services/api";
import Navbar from "@/components/layout/Navbar";
import { CheckCircle } from "lucide-react";

export default function CheckoutPage() {
  const { userInfo } = useAuth();
  const router = useRouter();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!userInfo) {
      router.push("/login");
    } else {
      fetchCheckoutProduct();
    }
  }, [userInfo, router]);

  const fetchCheckoutProduct = async () => {
    try {
      const checkoutId = localStorage.getItem('checkoutProductId');
      if (checkoutId) {
        const res = await api.get(`/products/${checkoutId}`);
        setProduct(res.data);
      } else {
        // Fallback to first product for testing
        const res = await api.get("/products");
        if (res.data && res.data.length > 0) {
          setProduct(res.data[0]);
        }
      }
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    try {
      if (!product) return;
      await api.post("/orders", {
        productId: product._id,
        paymentMethod: "COD"
      });
      setSuccess(true);
    } catch (error) {
      alert("Failed to place order");
      console.error(error);
    }
  };

  if (loading) return <div className="mt-32 text-center">Loading...</div>;

  if (success) {
    return (
      <>
        <Navbar />
        <main className="max-w-3xl mx-auto mt-32 p-8 text-center bg-white ambient-shadow rounded-xl">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl text-deep-navy font-bold mb-4">Order Placed Successfully!</h1>
          <p className="mb-6 text-on-surface-variant">
            Thank you for your purchase. Since this is Cash on Delivery, your digital product will be securely delivered to <strong>{userInfo?.email || userInfo?.phone}</strong> once the Admin approves it.
          </p>
          <button onClick={() => router.push('/')} className="bg-deep-navy text-white px-6 py-3 rounded">
            Return to Home
          </button>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="max-w-4xl mx-auto px-margin-mobile md:px-margin-desktop py-32">
        <h1 className="font-headline-lg text-headline-lg text-deep-navy mb-8">Checkout</h1>
        
        {product ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="bg-surface-container-lowest p-6 rounded-lg ambient-shadow">
              <h2 className="font-headline-md mb-4 border-b pb-2">Order Summary</h2>
              <div className="flex justify-between mb-4">
                <span>{product.title}</span>
                <span className="font-bold">${product.price}</span>
              </div>
              <div className="flex justify-between border-t pt-4 font-bold text-lg">
                <span>Total</span>
                <span>${product.price}</span>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-6 rounded-lg ambient-shadow">
              <h2 className="font-headline-md mb-4 border-b pb-2">Payment Details</h2>
              <p className="mb-4 text-on-surface-variant">
                You are logged in as <strong>{userInfo?.name}</strong> ({userInfo?.email || userInfo?.phone}).
              </p>
              <div className="p-4 border border-prestige-gold rounded bg-prestige-gold/10 mb-6">
                <strong>Payment Method:</strong> Cash on Delivery (COD) <br/>
                <span className="text-sm text-outline">Razorpay integration coming soon!</span>
              </div>
              
              <button 
                onClick={handlePlaceOrder}
                className="w-full bg-deep-navy text-white font-bold py-4 rounded hover:opacity-90"
              >
                Place Order
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center bg-yellow-100 text-yellow-800 p-8 rounded-lg">
            No products available in the database to checkout. Please ask an Admin to add a product first!
          </div>
        )}
      </main>
    </>
  );
}
