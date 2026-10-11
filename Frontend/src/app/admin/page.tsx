"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/services/api";
import { 
  Package, ShoppingBag, Plus, Search, 
  CheckCircle, Clock, Trash2, Edit, X, LayoutDashboard, LogOut, ChevronRight
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type Tab = 'dashboard' | 'products' | 'orders';

export default function AdminDashboard() {
  const { userInfo, logout } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [images, setImages] = useState(''); // Comma separated
  const [colors, setColors] = useState(''); // Comma separated
  const [specifications, setSpecifications] = useState(''); // Comma separated
  const [isNewArrival, setIsNewArrival] = useState(false);
  const [isSellingFast, setIsSellingFast] = useState(false);
  const [digitalContent, setDigitalContent] = useState('');
  
  // Organization Details
  const [category, setCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [sku, setSku] = useState('');
  const [sourceApp, setSourceApp] = useState('');
  const [stock, setStock] = useState('10');

  // Auto-generate SKU
  useEffect(() => {
    if (category || subCategory) {
      const catPrefix = category ? category.substring(0, 3).toUpperCase() : 'GEN';
      const subPrefix = subCategory ? subCategory.substring(0, 3).toUpperCase() : '000';
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      setSku(`${catPrefix}-${subPrefix}-${randomNum}`);
    }
  }, [category, subCategory]);

  useEffect(() => {
    if (!userInfo) {
      router.push("/login");
    } else if (userInfo.role !== "ADMIN") {
      router.push("/");
    } else {
      fetchData();
    }
  }, [userInfo, router]);

  const fetchData = async () => {
    try {
      const [prodRes, ordRes] = await Promise.all([
        api.get("/products"),
        api.get("/orders")
      ]);
      setProducts(prodRes.data);
      setOrders(ordRes.data);
    } catch (error) {
      console.error("Error fetching data", error);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title,
        description,
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : undefined,
        imageUrl,
        images: images ? images.split(',').map(s => s.trim()) : [],
        colors: colors ? colors.split(',').map(s => s.trim()) : [],
        specifications: specifications ? specifications.split(',').map(s => s.trim()) : [],
        isNewArrival,
        isSellingFast,
        digitalContent,
        category,
        subCategory,
        sku,
        sourceApp,
        stock: Number(stock)
      };

      if (editingProductId) {
        await api.put(`/products/${editingProductId}`, payload);
      } else {
        await api.post("/products", payload);
      }
      
      fetchData();
      resetForm();
    } catch (error) {
      console.error("Error saving product", error);
      alert("Failed to save product");
    }
  };

  const resetForm = () => {
    setTitle(''); setDescription(''); setPrice(''); setOriginalPrice(''); 
    setImageUrl(''); setImages(''); setColors(''); setSpecifications('');
    setIsNewArrival(false); setIsSellingFast(false); setDigitalContent('');
    setCategory(''); setSubCategory(''); setSku(''); setSourceApp(''); setStock('10');
    setEditingProductId(null);
    setIsAddProductModalOpen(false);
  };

  const handleEditClick = (product: any) => {
    setEditingProductId(product._id);
    setTitle(product.title);
    setDescription(product.description);
    setPrice(product.price?.toString() || '');
    setOriginalPrice(product.originalPrice?.toString() || '');
    setImageUrl(product.imageUrl || '');
    setImages(product.images ? product.images.join(', ') : '');
    setColors(product.colors ? product.colors.join(', ') : '');
    setSpecifications(product.specifications ? product.specifications.join(', ') : '');
    setIsNewArrival(product.isNewArrival || false);
    setIsSellingFast(product.isSellingFast || false);
    setDigitalContent(product.digitalContent || '');
    setCategory(product.category || '');
    setSubCategory(product.subCategory || '');
    setSku(product.sku || '');
    setSourceApp(product.sourceApp || '');
    setStock(product.stock?.toString() || '0');
    setIsAddProductModalOpen(true);
  };

  const markAsDelivered = async (orderId: string) => {
    try {
      await api.put(`/orders/${orderId}/deliver`);
      fetchData();
    } catch (error) {
      console.error("Error updating order", error);
      alert("Failed to update order");
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      try {
        await api.delete(`/products/${productId}`);
        fetchData();
      } catch (error) {
        console.error("Error deleting product", error);
        alert("Failed to delete product");
      }
    }
  };

  if (!userInfo || userInfo.role !== "ADMIN") return null;

  const totalRevenue = orders.reduce((acc, order) => acc + (order.product?.price || 0), 0);
  const pendingOrders = orders.filter(o => o.status === 'PENDING').length;

  // Search / Fuzzy Filter Logic
  const lowerQuery = searchQuery.toLowerCase();
  
  const filteredProducts = products.filter(p => 
    !searchQuery || 
    p.title.toLowerCase().includes(lowerQuery) || 
    (p.sku && p.sku.toLowerCase().includes(lowerQuery)) ||
    (p.category && p.category.toLowerCase().includes(lowerQuery)) ||
    (p.sourceApp && p.sourceApp.toLowerCase().includes(lowerQuery)) ||
    (p._id && p._id.toLowerCase().includes(lowerQuery))
  );

  const filteredOrders = orders.filter(o =>
    !searchQuery ||
    (o.user?.name && o.user.name.toLowerCase().includes(lowerQuery)) ||
    (o.user?.email && o.user.email.toLowerCase().includes(lowerQuery)) ||
    (o.product?.title && o.product.title.toLowerCase().includes(lowerQuery)) ||
    (o._id && o._id.toLowerCase().includes(lowerQuery))
  );

  return (
    <div className="min-h-screen bg-surface-bright flex flex-col md:flex-row font-body-md text-on-surface">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-deep-navy text-pure-white flex flex-col min-h-screen shadow-xl z-20">
        <div className="p-6 border-b border-surface-variant/20">
          <Link href="/" className="flex items-center">
            <Image src="/logo.png" alt="LuxeRegistry" width={140} height={40} className="object-contain" />
          </Link>
          <p className="text-outline-variant text-sm mt-1">Admin Portal</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('dashboard')} 
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-prestige-gold text-deep-navy font-bold' : 'hover:bg-white/10'}`}
          >
            <LayoutDashboard className="w-5 h-5 mr-3" /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('products')} 
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'products' ? 'bg-prestige-gold text-deep-navy font-bold' : 'hover:bg-white/10'}`}
          >
            <Package className="w-5 h-5 mr-3" /> Products
          </button>
          <button 
            onClick={() => setActiveTab('orders')} 
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeTab === 'orders' ? 'bg-prestige-gold text-deep-navy font-bold' : 'hover:bg-white/10'}`}
          >
            <ShoppingBag className="w-5 h-5 mr-3" /> Orders
            {pendingOrders > 0 && (
              <span className="ml-auto bg-error text-white text-xs font-bold px-2 py-0.5 rounded-full">{pendingOrders}</span>
            )}
          </button>
        </nav>

        <div className="p-4 border-t border-surface-variant/20">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 rounded-full bg-surface-variant/30 flex items-center justify-center text-prestige-gold font-bold">
              {userInfo.name.charAt(0)}
            </div>
            <div className="ml-3 overflow-hidden">
              <p className="text-sm font-bold truncate">{userInfo.name}</p>
              <p className="text-xs text-outline-variant truncate">{userInfo.email}</p>
            </div>
          </div>
          <button onClick={logout} className="w-full flex items-center text-sm text-outline-variant hover:text-white transition-colors px-2 py-2">
            <LogOut className="w-4 h-4 mr-2" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="bg-pure-white h-20 px-8 flex items-center justify-between shadow-sm z-10">
          <h1 className="font-headline-md text-2xl text-deep-navy capitalize">{activeTab}</h1>
          
          <div className="flex items-center space-x-4">
            <div className="relative hidden md:block">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-outline" />
              <input 
                type="text" 
                placeholder="Search..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-surface-container-low border-none rounded-full focus:ring-2 focus:ring-prestige-gold outline-none w-64 transition-all"
              />
            </div>
            {activeTab === 'products' && (
              <button 
                onClick={() => {
                  resetForm();
                  setIsAddProductModalOpen(true);
                }}
                className="bg-deep-navy text-white px-5 py-2.5 rounded-full flex items-center text-sm font-bold hover:bg-opacity-90 transition-all hover-lift"
              >
                <Plus className="w-4 h-4 mr-2" /> Add Product
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          
          {/* TAB: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Stats Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-pure-white p-6 rounded-xl ambient-shadow border border-surface-variant/30 flex items-center">
                  <div className="w-14 h-14 rounded-full bg-prestige-gold/20 flex items-center justify-center text-prestige-gold mr-4">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-outline text-sm font-bold uppercase tracking-wider mb-1">Total Orders</p>
                    <h3 className="text-3xl font-headline-md text-deep-navy">{orders.length}</h3>
                  </div>
                </div>
                <div className="bg-pure-white p-6 rounded-xl ambient-shadow border border-surface-variant/30 flex items-center">
                  <div className="w-14 h-14 rounded-full bg-deep-navy/10 flex items-center justify-center text-deep-navy mr-4">
                    <Package className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-outline text-sm font-bold uppercase tracking-wider mb-1">Total Products</p>
                    <h3 className="text-3xl font-headline-md text-deep-navy">{products.length}</h3>
                  </div>
                </div>
                <div className="bg-pure-white p-6 rounded-xl ambient-shadow border border-surface-variant/30 flex items-center">
                  <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center text-green-600 mr-4">
                    <CheckCircle className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-outline text-sm font-bold uppercase tracking-wider mb-1">Total Revenue</p>
                    <h3 className="text-3xl font-headline-md text-deep-navy">${totalRevenue.toLocaleString()}</h3>
                  </div>
                </div>
              </div>

              {/* Quick Actions & Recent Orders Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-pure-white rounded-xl ambient-shadow border border-surface-variant/30 overflow-hidden">
                  <div className="p-6 border-b border-surface-variant/30 flex justify-between items-center">
                    <h3 className="font-headline-sm text-lg text-deep-navy">Recent Orders</h3>
                    <button onClick={() => setActiveTab('orders')} className="text-sm text-prestige-gold font-bold hover:underline">View All</button>
                  </div>
                  <div className="p-0">
                    {orders.slice(0, 5).map(order => (
                      <div key={order._id} className="flex items-center justify-between p-4 border-b border-surface-variant/10 hover:bg-surface-container-lowest transition-colors">
                        <div>
                          <p className="font-bold text-deep-navy">{order.user?.name}</p>
                          <p className="text-sm text-outline">{order.product?.title}</p>
                        </div>
                        <div className="text-right">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-1 ${
                            order.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                          }`}>
                            {order.status}
                          </span>
                          <p className="text-sm font-bold text-deep-navy">${order.product?.price}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: PRODUCTS */}
          {activeTab === 'products' && (
            <div className="bg-pure-white rounded-xl ambient-shadow border border-surface-variant/30 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low text-deep-navy text-sm uppercase tracking-wider">
                      <th className="p-4 font-bold">Product</th>
                      <th className="p-4 font-bold">Price</th>
                      <th className="p-4 font-bold">ID</th>
                      <th className="p-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-outline">
                          {searchQuery ? "No products match your search." : "No products found. Add one above!"}
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map(product => (
                        <tr key={product._id} className="border-b border-surface-variant/20 hover:bg-surface-container-lowest transition-colors">
                          <td className="p-4 flex items-center">
                            <div className="w-16 h-16 rounded overflow-hidden bg-surface-variant relative mr-4 flex-shrink-0 border border-surface-variant/30">
                              {product.imageUrl ? (
                                <Image src={product.imageUrl} alt={product.title} fill className="object-cover" />
                              ) : (
                                <Package className="absolute inset-0 m-auto text-outline" />
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-deep-navy">{product.title}</p>
                              <div className="flex items-center space-x-2 mt-1">
                                {product.category && <span className="bg-surface-container-low text-xs px-2 py-0.5 rounded text-outline">{product.category}</span>}
                                {product.sku && <span className="bg-prestige-gold/20 text-prestige-gold text-xs px-2 py-0.5 rounded font-mono">{product.sku}</span>}
                              </div>
                            </div>
                          </td>
                          <td className="p-4 font-bold text-deep-navy">${product.price}</td>
                          <td className="p-4 text-sm text-outline font-mono">
                            #{product._id.substring(0, 8)}<br/>
                            <span className="text-xs text-deep-navy font-bold mt-1 block">Stock: {product.stock || 0}</span>
                            {product.sourceApp && <span className="text-xs text-prestige-gold block">via {product.sourceApp}</span>}
                          </td>
                          <td className="p-4 text-right">
                            <button onClick={() => handleEditClick(product)} className="p-2 text-outline hover:text-deep-navy transition-colors">
                              <Edit className="w-5 h-5" />
                            </button>
                            <button onClick={() => handleDeleteProduct(product._id)} className="p-2 text-outline hover:text-error transition-colors">
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: ORDERS */}
          {activeTab === 'orders' && (
            <div className="bg-pure-white rounded-xl ambient-shadow border border-surface-variant/30 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low text-deep-navy text-sm uppercase tracking-wider">
                      <th className="p-4 font-bold">Order Details</th>
                      <th className="p-4 font-bold">Customer</th>
                      <th className="p-4 font-bold">Status</th>
                      <th className="p-4 font-bold">Date</th>
                      <th className="p-4 font-bold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-outline">
                          {searchQuery ? "No orders match your search." : "No orders received yet."}
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map(order => (
                        <tr key={order._id} className="border-b border-surface-variant/20 hover:bg-surface-container-lowest transition-colors">
                          <td className="p-4">
                            <p className="font-bold text-deep-navy">{order.product?.title}</p>
                            <p className="text-xs text-outline font-mono">#{order._id.substring(0, 8)}</p>
                            <p className="text-sm font-bold mt-1">${order.product?.price} • {order.paymentMethod}</p>
                          </td>
                          <td className="p-4">
                            <p className="font-bold text-deep-navy">{order.user?.name}</p>
                            <p className="text-sm text-outline">{order.user?.email}</p>
                          </td>
                          <td className="p-4">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                              order.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                            }`}>
                              {order.status === 'DELIVERED' ? <CheckCircle className="w-3 h-3 mr-1" /> : <Clock className="w-3 h-3 mr-1" />}
                              {order.status}
                            </span>
                          </td>
                          <td className="p-4 text-sm text-outline">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-4 text-right">
                            {order.status === 'PENDING' ? (
                              <button 
                                onClick={() => markAsDelivered(order._id)}
                                className="bg-prestige-gold text-deep-navy px-4 py-2 rounded-full text-sm font-bold hover:bg-opacity-90 transition-colors hover-lift"
                              >
                                Mark Delivered
                              </button>
                            ) : (
                              <span className="text-sm text-outline flex items-center justify-end">
                                <CheckCircle className="w-4 h-4 mr-1 text-green-500" /> Completed
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Add Product Modal Overlay */}
      {isAddProductModalOpen && (
        <div className="fixed inset-0 bg-deep-navy/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-pure-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-surface-variant/30 flex justify-between items-center bg-surface-container-lowest">
              <h2 className="font-headline-md text-xl text-deep-navy flex items-center">
                <Package className="mr-2" /> {editingProductId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={resetForm} className="text-outline hover:text-error transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              <form id="add-product-form" onSubmit={handleSaveProduct} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-deep-navy mb-1">Product Title</label>
                    <input type="text" value={title} onChange={e => setTitle(e.target.value)} required 
                      className="w-full px-4 py-3 bg-surface-container-low border border-surface-variant rounded-lg focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none" 
                      placeholder="e.g., The Apex Rotating Watch" />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-deep-navy mb-1">Description</label>
                    <textarea value={description} onChange={e => setDescription(e.target.value)} required rows={3}
                      className="w-full px-4 py-3 bg-surface-container-low border border-surface-variant rounded-lg focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none resize-none" 
                      placeholder="Describe the product details..." />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-deep-navy mb-1">Price ($)</label>
                    <input type="number" value={price} onChange={e => setPrice(e.target.value)} required min="0" step="0.01"
                      className="w-full px-4 py-3 bg-surface-container-low border border-surface-variant rounded-lg focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none" 
                      placeholder="0.00" />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-deep-navy mb-1">Original Price ($)</label>
                    <input type="number" value={originalPrice} onChange={e => setOriginalPrice(e.target.value)} min="0" step="0.01"
                      className="w-full px-4 py-3 bg-surface-container-low border border-surface-variant rounded-lg focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none" 
                      placeholder="e.g. 1600.00" />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-deep-navy mb-1">Main Image URL</label>
                    <input type="url" value={imageUrl} onChange={e => setImageUrl(e.target.value)} required 
                      className="w-full px-4 py-3 bg-surface-container-low border border-surface-variant rounded-lg focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none" 
                      placeholder="https://..." />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-deep-navy mb-1">Gallery Images (comma separated)</label>
                    <input type="text" value={images} onChange={e => setImages(e.target.value)}
                      className="w-full px-4 py-3 bg-surface-container-low border border-surface-variant rounded-lg focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none" 
                      placeholder="url1, url2, url3" />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-deep-navy mb-1">Colors (hex or names, comma separated)</label>
                    <input type="text" value={colors} onChange={e => setColors(e.target.value)}
                      className="w-full px-4 py-3 bg-surface-container-low border border-surface-variant rounded-lg focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none" 
                      placeholder="#E53935, #1E88E5" />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-deep-navy mb-1">Specifications (comma separated)</label>
                    <input type="text" value={specifications} onChange={e => setSpecifications(e.target.value)}
                      className="w-full px-4 py-3 bg-surface-container-low border border-surface-variant rounded-lg focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none" 
                      placeholder="Water Resistance: 100m, Crystal: Sapphire" />
                  </div>
                  
                  <div className="md:col-span-2 flex space-x-6 bg-surface-container-low p-4 rounded-lg">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input type="checkbox" checked={isNewArrival} onChange={e => setIsNewArrival(e.target.checked)} className="w-4 h-4 text-deep-navy rounded focus:ring-deep-navy" />
                      <span className="text-sm font-bold text-deep-navy">Is New Arrival</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input type="checkbox" checked={isSellingFast} onChange={e => setIsSellingFast(e.target.checked)} className="w-4 h-4 text-deep-navy rounded focus:ring-deep-navy" />
                      <span className="text-sm font-bold text-deep-navy">Is Selling Fast</span>
                    </label>
                  </div>

                  <div className="md:col-span-2 border border-surface-variant p-4 rounded-lg bg-surface-container-low grid grid-cols-1 md:grid-cols-2 gap-4">
                    <h3 className="md:col-span-2 font-bold text-deep-navy text-sm border-b border-surface-variant pb-2">Organization & Sourcing</h3>
                    
                    <div>
                      <label className="block text-sm font-bold text-deep-navy mb-1">Category</label>
                      <input type="text" value={category} onChange={e => setCategory(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-surface-variant rounded-lg focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none" 
                        placeholder="e.g., Watches" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-deep-navy mb-1">Sub-Category</label>
                      <input type="text" value={subCategory} onChange={e => setSubCategory(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-surface-variant rounded-lg focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none" 
                        placeholder="e.g., Luxury" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-deep-navy mb-1">SKU (Auto-generated)</label>
                      <input type="text" value={sku} onChange={e => setSku(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-surface-variant rounded-lg focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none font-mono" 
                        placeholder="e.g., WTC-LUX-4821" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-deep-navy mb-1">Source App / Supplier</label>
                      <input type="text" value={sourceApp} onChange={e => setSourceApp(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-surface-variant rounded-lg focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none" 
                        placeholder="e.g., Meesho, AliExpress" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-deep-navy mb-1">Stock Quantity</label>
                      <input type="number" value={stock} onChange={e => setStock(e.target.value)} required min="0"
                        className="w-full px-4 py-3 bg-white border border-surface-variant rounded-lg focus:border-deep-navy focus:ring-1 focus:ring-deep-navy transition-colors outline-none" 
                        placeholder="10" />
                    </div>
                  </div>

                  <div className="md:col-span-2 border border-prestige-gold/50 bg-prestige-gold/5 p-4 rounded-lg">
                    <label className="block text-sm font-bold text-deep-navy mb-1 flex items-center">
                      Digital Delivery Content <span className="ml-2 text-xs font-normal text-outline">(Sent securely via email upon delivery)</span>
                    </label>
                    <input type="text" value={digitalContent} onChange={e => setDigitalContent(e.target.value)} required 
                      className="w-full px-4 py-3 bg-white border border-surface-variant rounded-lg focus:border-prestige-gold focus:ring-1 focus:ring-prestige-gold transition-colors outline-none" 
                      placeholder="Enter the secure download link, license key, or PDF URL..." />
                  </div>
                </div>
              </form>
            </div>
            
            <div className="px-6 py-4 border-t border-surface-variant/30 flex justify-end space-x-3 bg-surface-container-lowest">
              <button onClick={resetForm} className="px-6 py-2.5 rounded-lg font-bold text-outline hover:bg-surface-variant/20 transition-colors">
                Cancel
              </button>
              <button type="submit" form="add-product-form" className="px-6 py-2.5 rounded-lg font-bold bg-deep-navy text-pure-white hover:bg-opacity-90 hover-lift flex items-center">
                <Plus className="w-4 h-4 mr-2" /> {editingProductId ? 'Save Changes' : 'Publish Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
