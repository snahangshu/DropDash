"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Plus,
  Pencil,
  Trash2,
  Search,
  CheckCircle2,
  Mail,
  LogOut,
  X,
  RefreshCw,
  ExternalLink,
  AlertCircle,
  Image as ImageIcon,
  Upload,
  Video,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import api from "@/services/api";
import {
  OrderStatus,
  OrderStatusBadge,
} from "@/components/orders/OrderStatusTimeline";

interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  videoUrl?: string;
  category?: string;
  digitalContent: string;
  specifications?: string[];
  isNewArrival?: boolean;
  isSellingFast?: boolean;
  stock?: number;
}

interface OrderItem {
  title: string;
  price: number;
  imageUrl?: string;
  quantity: number;
}

interface Order {
  _id: string;
  user?: { _id?: string; name?: string; email?: string };
  product?: { _id?: string; title?: string; price?: number; imageUrl?: string };
  items?: OrderItem[];
  totalAmount?: number;
  deliveryEmail?: string;
  status: OrderStatus;
  paymentMethod?: string;
  deliveryNote?: string;
  emailSent?: boolean;
  emailError?: string;
  createdAt: string;
  acceptedAt?: string;
  deliveredAt?: string;
}

interface CollectionItem {
  _id: string;
  title: string;
  subtitle?: string;
  category: string;
  imageUrl: string;
  order: number;
}

const emptyProductForm = {
  title: "",
  category: "Digital",
  price: "",
  originalPrice: "",
  imageUrl: "",
  videoUrl: "",
  description: "",
  digitalContent: "",
  specificationsText: "",
  isNewArrival: false,
  isSellingFast: false,
};

const emptyCollectionForm = {
  title: "",
  subtitle: "",
  category: "",
  imageUrl: "",
  order: "1",
};

export default function AdminDashboard() {
  const { userInfo, isHydrated, logout } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"dashboard" | "orders" | "products" | "collections">("orders");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Order filters & delivery modal
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [actionOrderId, setActionOrderId] = useState<string | null>(null);
  const [deliverModalOrder, setDeliverModalOrder] = useState<Order | null>(null);
  const [deliveryNote, setDeliveryNote] = useState("");

  // Product search & modal
  const [productSearch, setProductSearch] = useState("");
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState(emptyProductForm);
  const [savingProduct, setSavingProduct] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  // Collections modal
  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [editingCollectionId, setEditingCollectionId] = useState<string | null>(null);
  const [collectionForm, setCollectionForm] = useState(emptyCollectionForm);
  const [savingCollection, setSavingCollection] = useState(false);
  const [deleteCollectionTarget, setDeleteCollectionTarget] = useState<CollectionItem | null>(null);

  // Categories & Uploads
  const [savedCategories, setSavedCategories] = useState<string[]>([]);
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [uploadingField, setUploadingField] = useState<
    null | "collectionImage" | "productImage" | "productVideo"
  >(null);

  const existingCategories = useMemo(() => {
    const set = new Set<string>(savedCategories);
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    collections.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [savedCategories, products, collections]);

  const handleCreateCategory = async (target: "collection" | "product") => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    try {
      setCreatingCategory(true);
      const { data } = await api.post("/categories", { name: trimmed });
      const createdName = data?.name || trimmed;
      setSavedCategories((prev) =>
        prev.some((c) => c.toLowerCase() === createdName.toLowerCase())
          ? prev
          : [...prev, createdName]
      );
      if (target === "collection") {
        setCollectionForm((prev) => ({ ...prev, category: createdName }));
      } else {
        setProductForm((prev) => ({ ...prev, category: createdName }));
      }
      setNewCategoryName("");
      setShowNewCategoryInput(false);
      showNotice("success", `Category "${createdName}" created.`);
    } catch (err: any) {
      showNotice("error", err?.response?.data?.message || "Failed to create category.");
    } finally {
      setCreatingCategory(false);
    }
  };

  const handleUploadMedia = async (
    file: File,
    field: "collectionImage" | "productImage" | "productVideo"
  ) => {
    try {
      setUploadingField(field);
      const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const token = userInfo?.token;
      const res = await fetch(
        `${baseURL}/upload?filename=${encodeURIComponent(file.name)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": file.type,
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: file,
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Upload failed");
      }
      if (field === "collectionImage") {
        setCollectionForm((prev) => ({ ...prev, imageUrl: data.url }));
      } else if (field === "productImage") {
        setProductForm((prev) => ({ ...prev, imageUrl: data.url }));
      } else {
        setProductForm((prev) => ({ ...prev, videoUrl: data.url }));
      }
      showNotice("success", `${file.type.startsWith("video/") ? "Video" : "Image"} uploaded successfully.`);
    } catch (err: any) {
      showNotice("error", err?.message || "Failed to upload file.");
    } finally {
      setUploadingField(null);
    }
  };

  const showNotice = (type: "success" | "error", text: string) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 5000);
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [productsRes, ordersRes, collectionsRes, categoriesRes] = await Promise.all([
        api.get("/products/admin"),
        api.get("/orders"),
        api.get("/collections"),
        api.get("/categories").catch(() => ({ data: [] })),
      ]);
      setProducts(Array.isArray(productsRes.data) ? productsRes.data : []);
      setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
      setCollections(Array.isArray(collectionsRes.data) ? collectionsRes.data : []);
      if (Array.isArray(categoriesRes.data)) {
        setSavedCategories(
          categoriesRes.data
            .map((c: { name?: string }) => c?.name)
            .filter((n: unknown): n is string => typeof n === "string" && n.length > 0)
        );
      }
    } catch (err: any) {
      showNotice("error", err?.response?.data?.message || "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isHydrated) return;
    if (!userInfo) {
      router.replace("/login?redirect=/admin");
      return;
    }
    if (userInfo.role !== "ADMIN") {
      router.replace("/");
      return;
    }
    fetchData();
  }, [isHydrated, userInfo, router]);

  const getOrderTotal = (order: Order) => {
    if (typeof order.totalAmount === "number" && order.totalAmount > 0) return order.totalAmount;
    if (order.items && order.items.length > 0) {
      return order.items.reduce((s, i) => s + i.price * i.quantity, 0);
    }
    return order.product?.price || 0;
  };

  const getOrderItems = (order: Order): OrderItem[] => {
    if (order.items && order.items.length > 0) return order.items;
    if (order.product?.title) {
      return [
        {
          title: order.product.title,
          price: order.product.price || 0,
          imageUrl: order.product.imageUrl,
          quantity: 1,
        },
      ];
    }
    return [];
  };

  const stats = useMemo(() => {
    const pending = orders.filter((o) => o.status === "PENDING").length;
    const accepted = orders.filter((o) => o.status === "ACCEPTED").length;
    const delivered = orders.filter((o) => o.status === "DELIVERED").length;
    const revenue = orders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((acc, o) => acc + getOrderTotal(o), 0);
    return { pending, accepted, delivered, revenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = orderStatusFilter === "ALL" || order.status === orderStatusFilter;
      const email = (order.deliveryEmail || order.user?.email || "").toLowerCase();
      const customer = (order.user?.name || "").toLowerCase();
      const itemsText = getOrderItems(order)
        .map((i) => i.title.toLowerCase())
        .join(" ");
      const matchesQuery =
        !q ||
        order._id.toLowerCase().includes(q) ||
        email.includes(q) ||
        customer.includes(q) ||
        itemsText.includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter(
      (p) =>
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const handleAcceptOrder = async (orderId: string) => {
    try {
      setActionOrderId(orderId);
      const { data } = await api.put(`/orders/${orderId}/accept`);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data : o)));
      showNotice("success", "Order accepted. Ready for digital email delivery.");
    } catch (err: any) {
      showNotice("error", err?.response?.data?.message || "Could not accept order.");
    } finally {
      setActionOrderId(null);
    }
  };

  const handleDeliverOrder = async () => {
    if (!deliverModalOrder) return;
    try {
      setActionOrderId(deliverModalOrder._id);
      const { data } = await api.put(`/orders/${deliverModalOrder._id}/deliver`, {
        deliveryNote: deliveryNote.trim(),
      });
      setOrders((prev) => prev.map((o) => (o._id === deliverModalOrder._id ? data : o)));
      setDeliverModalOrder(null);
      setDeliveryNote("");
      if (data.emailSent) {
        showNotice("success", `Marked delivered & email sent to ${data.deliveryEmail}.`);
      } else {
        showNotice(
          "error",
          `Marked delivered, but email could not be sent automatically (${data.emailError || "check SMTP config"}).`
        );
      }
    } catch (err: any) {
      showNotice("error", err?.response?.data?.message || "Could not mark order delivered.");
    } finally {
      setActionOrderId(null);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      setActionOrderId(orderId);
      const { data } = await api.put(`/orders/${orderId}/cancel`, {
        deliveryNote: "Cancelled by admin.",
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data : o)));
      showNotice("success", "Order cancelled.");
    } catch (err: any) {
      showNotice("error", err?.response?.data?.message || "Could not cancel order.");
    } finally {
      setActionOrderId(null);
    }
  };

  const openCreateProduct = () => {
    setEditingProductId(null);
    setProductForm(emptyProductForm);
    setShowProductModal(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProductId(product._id);
    setProductForm({
      title: product.title,
      category: product.category || "Digital",
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : "",
      imageUrl: product.imageUrl,
      videoUrl: product.videoUrl || "",
      description: product.description,
      digitalContent: product.digitalContent || "",
      specificationsText: (product.specifications || []).join("\n"),
      isNewArrival: Boolean(product.isNewArrival),
      isSellingFast: Boolean(product.isSellingFast),
    });
    setShowNewCategoryInput(false);
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingProduct(true);
      const payload = {
        title: productForm.title.trim(),
        category: productForm.category.trim() || "Digital",
        price: Number(productForm.price),
        originalPrice: productForm.originalPrice ? Number(productForm.originalPrice) : undefined,
        imageUrl: productForm.imageUrl.trim(),
        videoUrl: productForm.videoUrl.trim() || undefined,
        description: productForm.description.trim(),
        digitalContent: productForm.digitalContent.trim(),
        specifications: productForm.specificationsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        isNewArrival: productForm.isNewArrival,
        isSellingFast: productForm.isSellingFast,
      };

      if (editingProductId) {
        const { data } = await api.put(`/products/${editingProductId}`, payload);
        setProducts((prev) => prev.map((p) => (p._id === editingProductId ? data : p)));
        showNotice("success", "Product updated.");
      } else {
        const { data } = await api.post("/products", payload);
        setProducts((prev) => [data, ...prev]);
        showNotice("success", "Product created.");
      }
      setShowProductModal(false);
    } catch (err: any) {
      showNotice("error", err?.response?.data?.message || "Failed to save product.");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/products/${deleteTarget._id}`);
      setProducts((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      setDeleteTarget(null);
      showNotice("success", "Product deleted.");
    } catch (err: any) {
      showNotice("error", err?.response?.data?.message || "Failed to delete product.");
    }
  };

  const openCreateCollection = () => {
    setEditingCollectionId(null);
    setCollectionForm({
      ...emptyCollectionForm,
      order: String(collections.length + 1),
    });
    setShowCollectionModal(true);
  };

  const openEditCollection = (item: CollectionItem) => {
    setEditingCollectionId(item._id);
    setCollectionForm({
      title: item.title,
      subtitle: item.subtitle || "",
      category: item.category,
      imageUrl: item.imageUrl,
      order: String(item.order || 1),
    });
    setShowCollectionModal(true);
  };

  const handleSaveCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingCollection(true);
      const payload = {
        title: collectionForm.title.trim(),
        subtitle: collectionForm.subtitle.trim() || undefined,
        category: collectionForm.category.trim(),
        imageUrl: collectionForm.imageUrl.trim(),
        order: Number(collectionForm.order) || 1,
      };

      if (editingCollectionId) {
        const { data } = await api.put(`/collections/${editingCollectionId}`, payload);
        setCollections((prev) =>
          prev
            .map((c) => (c._id === editingCollectionId ? data : c))
            .sort((a, b) => a.order - b.order)
        );
        showNotice("success", "Collection card updated on Home page.");
      } else {
        const { data } = await api.post("/collections", payload);
        setCollections((prev) => [...prev, data].sort((a, b) => a.order - b.order));
        showNotice("success", "Collection card added to Home page.");
      }
      setShowCollectionModal(false);
    } catch (err: any) {
      showNotice("error", err?.response?.data?.message || "Failed to save collection.");
    } finally {
      setSavingCollection(false);
    }
  };

  const handleDeleteCollection = async () => {
    if (!deleteCollectionTarget) return;
    try {
      await api.delete(`/collections/${deleteCollectionTarget._id}`);
      setCollections((prev) => prev.filter((c) => c._id !== deleteCollectionTarget._id));
      setDeleteCollectionTarget(null);
      showNotice("success", "Collection card removed.");
    } catch (err: any) {
      showNotice("error", err?.response?.data?.message || "Failed to delete collection.");
    }
  };

  if (!isHydrated || !userInfo || userInfo.role !== "ADMIN") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-sm text-outline">
        Checking admin access...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-outline-variant/40 flex flex-col shrink-0">
        <div className="px-5 py-4 border-b border-outline-variant/30 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="DropDash" className="h-8 w-auto object-contain" />
            <div>
              <p className="text-sm font-bold text-deep-navy leading-none">DropDash</p>
              <p className="text-[11px] text-outline mt-0.5">Admin Console</p>
            </div>
          </Link>
        </div>

        <nav className="p-3 flex md:flex-col gap-1 overflow-x-auto">
          {[
            { id: "dashboard" as const, label: "Overview", icon: LayoutDashboard },
            {
              id: "orders" as const,
              label: "Orders",
              icon: ShoppingCart,
              badge: stats.pending > 0 ? stats.pending : undefined,
            },
            { id: "products" as const, label: "Products", icon: Package },
            { id: "collections" as const, label: "Collections", icon: ImageIcon },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "bg-deep-navy text-white"
                    : "text-on-surface-variant hover:bg-surface-container hover:text-deep-navy"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full ${
                      active ? "bg-prestige-gold text-deep-navy" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto p-3 border-t border-outline-variant/30 hidden md:block space-y-1">
          <Link
            href="/products"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium text-on-surface-variant hover:bg-surface-container"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Storefront
          </Link>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium text-error hover:bg-red-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 md:p-8 max-w-6xl w-full mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-headline-md text-2xl font-semibold text-deep-navy capitalize">
              {activeTab === "dashboard" ? "Overview" : activeTab}
            </h1>
            <p className="text-xs text-outline mt-0.5">
              Accept customer orders, deliver digital products by email, and keep statuses up to date.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-outline-variant/60 rounded-lg text-xs font-semibold text-deep-navy hover:bg-surface-container disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            {activeTab === "products" && (
              <button
                onClick={openCreateProduct}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-deep-navy text-white rounded-lg text-xs font-semibold hover:bg-deep-navy/90"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Product
              </button>
            )}
            {activeTab === "collections" && (
              <button
                onClick={openCreateCollection}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-deep-navy text-white rounded-lg text-xs font-semibold hover:bg-deep-navy/90"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Collection Card
              </button>
            )}
          </div>
        </header>

        {banner && (
          <div
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg text-sm border ${
              banner.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-red-50 border-red-200 text-error"
            }`}
          >
            <span className="flex items-center gap-2">
              {banner.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              {banner.text}
            </span>
            <button onClick={() => setBanner(null)} aria-label="Dismiss notice">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Pending Acceptance", value: stats.pending, accent: "text-amber-800" },
                { label: "Accepted (To Deliver)", value: stats.accepted, accent: "text-blue-800" },
                { label: "Delivered", value: stats.delivered, accent: "text-emerald-800" },
                {
                  label: "Total Revenue",
                  value: `₹${stats.revenue.toLocaleString("en-IN")}`,
                  accent: "text-deep-navy",
                },
              ].map((card) => (
                <div
                  key={card.label}
                  className="bg-white border border-outline-variant/40 rounded-lg p-5"
                >
                  <p className="text-xs font-medium text-outline">{card.label}</p>
                  <p className={`text-2xl font-bold mt-2 ${card.accent}`}>{card.value}</p>
                </div>
              ))}
            </div>

            <div className="bg-white border border-outline-variant/40 rounded-lg overflow-hidden">
              <div className="px-5 py-4 border-b border-outline-variant/30 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-deep-navy">Recent Orders</h2>
                <button
                  onClick={() => setActiveTab("orders")}
                  className="text-xs font-semibold text-deep-navy hover:underline"
                >
                  Manage all orders
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface text-xs text-outline border-b border-outline-variant/30">
                    <tr>
                      <th className="px-5 py-3 font-medium">Customer</th>
                      <th className="px-5 py-3 font-medium">Items</th>
                      <th className="px-5 py-3 font-medium">Total</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20">
                    {orders.slice(0, 6).map((order) => (
                      <tr key={order._id}>
                        <td className="px-5 py-3">
                          <p className="font-medium text-deep-navy">{order.user?.name || "Customer"}</p>
                          <p className="text-xs text-outline">{order.deliveryEmail || order.user?.email}</p>
                        </td>
                        <td className="px-5 py-3 text-on-surface-variant">
                          {getOrderItems(order)
                            .map((i) => `${i.title} (x${i.quantity})`)
                            .join(", ") || "—"}
                        </td>
                        <td className="px-5 py-3 font-semibold text-deep-navy">
                          ₹{getOrderTotal(order).toLocaleString("en-IN")}
                        </td>
                        <td className="px-5 py-3">
                          <OrderStatusBadge status={order.status} />
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && !loading && (
                      <tr>
                        <td colSpan={4} className="px-5 py-8 text-center text-sm text-outline">
                          No orders yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            <div className="flex flex-col lg:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search by customer, email, product, or order ID..."
                  className="w-full pl-9 pr-3 py-2 bg-white border border-outline-variant/50 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(["ALL", "PENDING", "ACCEPTED", "DELIVERED", "CANCELLED"] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setOrderStatusFilter(status)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                      orderStatusFilter === status
                        ? "bg-deep-navy text-white border-deep-navy"
                        : "bg-white text-on-surface-variant border-outline-variant/50 hover:bg-surface-container"
                    }`}
                  >
                    {status === "ALL" ? "All" : status.charAt(0) + status.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border border-outline-variant/40 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface text-xs text-outline border-b border-outline-variant/30">
                    <tr>
                      <th className="px-4 py-3 font-medium">Order</th>
                      <th className="px-4 py-3 font-medium">Customer & Email</th>
                      <th className="px-4 py-3 font-medium">Items</th>
                      <th className="px-4 py-3 font-medium">Total</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/25">
                    {filteredOrders.map((order) => {
                      const items = getOrderItems(order);
                      const busy = actionOrderId === order._id;
                      const recipientEmail = order.deliveryEmail || order.user?.email || "—";

                      return (
                        <tr key={order._id} className="align-top">
                          <td className="px-4 py-4">
                            <p className="font-mono text-xs font-semibold text-deep-navy">
                              #{order._id.slice(-6).toUpperCase()}
                            </p>
                            <p className="text-[11px] text-outline mt-0.5">
                              {new Date(order.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </td>

                          <td className="px-4 py-4">
                            <p className="font-medium text-deep-navy">
                              {order.user?.name || "Customer"}
                            </p>
                            <p className="text-xs text-on-surface-variant flex items-center gap-1 mt-0.5">
                              <Mail className="w-3 h-3 text-outline shrink-0" />
                              <span className="break-all">{recipientEmail}</span>
                            </p>
                          </td>

                          <td className="px-4 py-4 max-w-xs">
                            <ul className="space-y-1 text-xs text-on-surface">
                              {items.map((item, i) => (
                                <li key={i}>
                                  <span className="font-medium">{item.title}</span>{" "}
                                  <span className="text-outline">&times; {item.quantity}</span>
                                </li>
                              ))}
                            </ul>
                            {order.deliveryNote && (
                              <p className="text-[11px] text-outline mt-1.5 italic">
                                Note: {order.deliveryNote}
                              </p>
                            )}
                          </td>

                          <td className="px-4 py-4 font-semibold text-deep-navy whitespace-nowrap">
                            ₹{getOrderTotal(order).toLocaleString("en-IN")}
                          </td>

                          <td className="px-4 py-4 whitespace-nowrap">
                            <OrderStatusBadge status={order.status} />
                            {order.status === "DELIVERED" && (
                              <p
                                className={`text-[11px] mt-1 ${
                                  order.emailSent ? "text-emerald-700" : "text-amber-700"
                                }`}
                              >
                                {order.emailSent ? "Email sent" : "Manual email"}
                              </p>
                            )}
                          </td>

                          <td className="px-4 py-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              {order.status === "PENDING" && (
                                <>
                                  <button
                                    disabled={busy}
                                    onClick={() => handleAcceptOrder(order._id)}
                                    className="px-3 py-1.5 bg-deep-navy text-white text-xs font-semibold rounded-md hover:bg-deep-navy/90 disabled:opacity-50"
                                  >
                                    {busy ? "Saving..." : "Accept Order"}
                                  </button>
                                  <button
                                    disabled={busy}
                                    onClick={() => handleCancelOrder(order._id)}
                                    className="px-2.5 py-1.5 border border-outline-variant text-xs font-medium text-error rounded-md hover:bg-red-50 disabled:opacity-50"
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}

                              {order.status === "ACCEPTED" && (
                                <>
                                  <button
                                    disabled={busy}
                                    onClick={() => {
                                      setDeliverModalOrder(order);
                                      setDeliveryNote("");
                                    }}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-md hover:bg-emerald-800 disabled:opacity-50"
                                  >
                                    <Mail className="w-3.5 h-3.5" />
                                    Mark Delivered
                                  </button>
                                  <button
                                    disabled={busy}
                                    onClick={() => handleCancelOrder(order._id)}
                                    className="px-2.5 py-1.5 border border-outline-variant text-xs font-medium text-error rounded-md hover:bg-red-50 disabled:opacity-50"
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}

                              {(order.status === "DELIVERED" || order.status === "CANCELLED") && (
                                <span className="text-xs text-outline">No actions</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredOrders.length === 0 && !loading && (
                      <tr>
                        <td colSpan={6} className="px-5 py-10 text-center text-sm text-outline">
                          No orders match your filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === "products" && (
          <div className="space-y-4">
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-9 pr-3 py-2 bg-white border border-outline-variant/50 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
              />
            </div>

            <div className="bg-white border border-outline-variant/40 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface text-xs text-outline border-b border-outline-variant/30">
                    <tr>
                      <th className="px-4 py-3 font-medium">Product</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Price</th>
                      <th className="px-4 py-3 font-medium">Email Payload</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/25">
                    {filteredProducts.map((product) => (
                      <tr key={product._id}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={product.imageUrl}
                              alt={product.title}
                              className="w-10 h-10 rounded-md object-cover border border-outline-variant/30 shrink-0"
                            />
                            <span className="font-semibold text-deep-navy">{product.title}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-on-surface-variant">
                          {product.category || "Digital"}
                        </td>
                        <td className="px-4 py-3 font-semibold text-deep-navy">
                          ₹{product.price.toLocaleString("en-IN")}
                        </td>
                        <td className="px-4 py-3 text-xs text-outline max-w-[200px] truncate">
                          {product.digitalContent ? "Configured" : "Missing"}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            onClick={() => openEditProduct(product)}
                            className="p-2 text-deep-navy hover:bg-surface-container rounded-md mr-1"
                            title="Edit product"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(product)}
                            className="p-2 text-error hover:bg-red-50 rounded-md"
                            title="Delete product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredProducts.length === 0 && !loading && (
                      <tr>
                        <td colSpan={5} className="px-5 py-10 text-center text-sm text-outline">
                          No products found. Click &ldquo;Add Product&rdquo; to create your first digital item.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        {/* COLLECTIONS TAB */}
        {activeTab === "collections" && (
          <div className="space-y-5">
            <div className="bg-white border border-outline-variant/40 rounded-lg p-4 text-sm text-on-surface-variant">
              Manage the <strong>Curated Collections</strong> bento grid on your Home page. Slot <strong>1</strong> is the large left card; Slots <strong>2</strong> &amp; <strong>3</strong> appear stacked on the right. Clicking a card sends shoppers directly to <code className="text-xs bg-surface-container px-1.5 py-0.5 rounded">/products?category=NAME</code>.
            </div>

            {collections.length === 0 && !loading ? (
              <div className="bg-white border border-outline-variant/40 rounded-lg p-12 text-center space-y-3">
                <ImageIcon className="w-8 h-8 text-outline mx-auto" />
                <p className="text-sm font-semibold text-deep-navy">
                  Using default Home page images
                </p>
                <p className="text-xs text-outline max-w-md mx-auto">
                  Add up to 3 custom collection cards here to replace the default Curated Collections images and link each card to a product category.
                </p>
                <button
                  onClick={openCreateCollection}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-deep-navy text-white rounded-lg text-xs font-semibold hover:bg-deep-navy/90"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add First Collection Card
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {collections.map((item) => (
                  <div
                    key={item._id}
                    className="bg-white border border-outline-variant/40 rounded-xl overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-[4/3] bg-surface-container">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 bg-white/95 text-deep-navy text-[11px] font-bold px-2.5 py-1 rounded-md border border-outline-variant/40">
                        Slot #{item.order}
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-deep-navy">{item.title}</h3>
                        <p className="text-xs text-outline mt-0.5">
                          Category: <strong className="text-deep-navy">{item.category}</strong>
                        </p>
                      </div>
                      <div className="mt-auto pt-3 border-t border-outline-variant/25 flex items-center justify-between gap-2">
                        <Link
                          href={`/products?category=${encodeURIComponent(item.category)}`}
                          className="text-xs font-medium text-deep-navy hover:underline inline-flex items-center gap-1"
                        >
                          Preview <ExternalLink className="w-3 h-3" />
                        </Link>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEditCollection(item)}
                            className="p-2 text-deep-navy hover:bg-surface-container rounded-md"
                            title="Edit collection"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteCollectionTarget(item)}
                            className="p-2 text-error hover:bg-red-50 rounded-md"
                            title="Delete collection"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* MARK DELIVERED MODAL */}
      {deliverModalOrder && (
        <div className="fixed inset-0 z-50 bg-ink-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 border border-outline-variant/40 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-deep-navy">
                  Deliver Order #{deliverModalOrder._id.slice(-6).toUpperCase()}
                </h2>
                <p className="text-xs text-on-surface-variant mt-1">
                  Recipient:{" "}
                  <strong className="text-deep-navy">
                    {deliverModalOrder.deliveryEmail || deliverModalOrder.user?.email}
                  </strong>
                </p>
              </div>
              <button
                onClick={() => setDeliverModalOrder(null)}
                className="p-1 text-outline hover:text-deep-navy"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-on-surface-variant bg-surface border border-outline-variant/30 rounded-md p-3">
              Confirming will update this order&apos;s status to <strong>DELIVERED</strong> (visible in the customer&apos;s <strong>My Orders</strong> page) and attempt to send the digital content email automatically.
            </p>

            <div>
              <label className="block text-xs font-semibold text-deep-navy mb-1.5">
                Optional Delivery Note (shown to customer)
              </label>
              <textarea
                rows={3}
                value={deliveryNote}
                onChange={(e) => setDeliveryNote(e.target.value)}
                placeholder="e.g., Access link sent to your Gmail. Check spam folder if needed."
                className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeliverModalOrder(null)}
                className="px-4 py-2 text-sm font-medium border border-outline-variant rounded-lg text-deep-navy hover:bg-surface-container"
              >
                Cancel
              </button>
              <button
                disabled={actionOrderId === deliverModalOrder._id}
                onClick={handleDeliverOrder}
                className="px-4 py-2 text-sm font-semibold bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 disabled:opacity-50"
              >
                {actionOrderId === deliverModalOrder._id ? "Delivering..." : "Confirm Delivered"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT CREATE / EDIT MODAL */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-ink-black/40 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-xl w-full p-6 my-8 border border-outline-variant/40 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-deep-navy">
                {editingProductId ? "Edit Product" : "New Digital Product"}
              </h2>
              <button
                onClick={() => setShowProductModal(false)}
                className="p-1 text-outline hover:text-deep-navy"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-deep-navy mb-1">Title *</label>
                  <input
                    required
                    value={productForm.title}
                    onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                    className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-deep-navy">Category</label>
                    <button
                      type="button"
                      onClick={() => setShowNewCategoryInput((v) => !v)}
                      className="text-[11px] font-semibold text-deep-navy hover:underline"
                    >
                      {showNewCategoryInput ? "Cancel" : "+ New Category"}
                    </button>
                  </div>
                  {showNewCategoryInput ? (
                    <div className="flex gap-1.5">
                      <input
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="Category name"
                        className="flex-1 min-w-0 px-3 py-2 border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
                      />
                      <button
                        type="button"
                        disabled={creatingCategory}
                        onClick={() => handleCreateCategory("product")}
                        className="px-3 py-2 bg-deep-navy text-white rounded-lg text-xs font-semibold disabled:opacity-50"
                      >
                        {creatingCategory ? "..." : "Add"}
                      </button>
                    </div>
                  ) : (
                    <select
                      value={productForm.category}
                      onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                      className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm bg-white focus:outline-none focus:border-deep-navy"
                    >
                      {!existingCategories.includes(productForm.category) && productForm.category && (
                        <option value={productForm.category}>{productForm.category}</option>
                      )}
                      {existingCategories.length === 0 && <option value="Digital">Digital</option>}
                      {existingCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-deep-navy mb-1">Price (₹) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-deep-navy mb-1">
                    Original Price (optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={productForm.originalPrice}
                    onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value })}
                    className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-deep-navy">
                    Product Image *
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-outline-variant/60 rounded-md text-[11px] font-semibold text-deep-navy cursor-pointer hover:bg-surface-container">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingField === "productImage" ? "Uploading..." : "Upload Image"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      disabled={uploadingField !== null}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadMedia(file, "productImage");
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                <p className="text-[11px] text-outline">
                  Recommended size: <strong>1000 &times; 1250 px</strong> (4:5 portrait) or{" "}
                  <strong>1000 &times; 1000 px</strong> (square) &bull; JPG, PNG, WebP &bull; max 10 MB
                </p>
                <input
                  required
                  value={productForm.imageUrl}
                  onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                  placeholder="Upload a file above or paste image URL (https://...)"
                  className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
                />
                {productForm.imageUrl && (
                  <img
                    src={productForm.imageUrl}
                    alt="Product preview"
                    className="w-24 h-24 rounded-lg object-cover border border-outline-variant/30"
                  />
                )}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-deep-navy flex items-center gap-1.5">
                    <Video className="w-3.5 h-3.5" />
                    Product Video (optional)
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-outline-variant/60 rounded-md text-[11px] font-semibold text-deep-navy cursor-pointer hover:bg-surface-container">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingField === "productVideo" ? "Uploading..." : "Upload Video"}
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      disabled={uploadingField !== null}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadMedia(file, "productVideo");
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                <p className="text-[11px] text-outline">
                  Recommended: <strong>1280 &times; 720 px</strong> (16:9) or{" "}
                  <strong>1080 &times; 1080 px</strong> &bull; MP4, WebM, MOV &bull; max 50 MB
                </p>
                <input
                  value={productForm.videoUrl}
                  onChange={(e) => setProductForm({ ...productForm, videoUrl: e.target.value })}
                  placeholder="Optional: upload video above or paste video URL"
                  className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
                />
                {productForm.videoUrl && (
                  <video
                    src={productForm.videoUrl}
                    controls
                    className="w-full max-h-40 rounded-lg border border-outline-variant/30 bg-black"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-deep-navy mb-1">Description *</label>
                <textarea
                  required
                  rows={2}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-deep-navy mb-1">
                  Digital Delivery Content (hidden from public, emailed on delivery) *
                </label>
                <textarea
                  required
                  rows={2}
                  value={productForm.digitalContent}
                  onChange={(e) =>
                    setProductForm({ ...productForm, digitalContent: e.target.value })
                  }
                  placeholder="Download URL, license key, or access instructions"
                  className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-deep-navy mb-1">
                  What&apos;s Included (one item per line)
                </label>
                <textarea
                  rows={2}
                  value={productForm.specificationsText}
                  onChange={(e) =>
                    setProductForm({ ...productForm, specificationsText: e.target.value })
                  }
                  placeholder="Lifetime email access&#10;PDF guide included"
                  className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
                />
              </div>

              <div className="flex items-center gap-6 text-sm text-deep-navy">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isNewArrival}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isNewArrival: e.target.checked })
                    }
                    className="accent-deep-navy"
                  />
                  Mark as New
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isSellingFast}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isSellingFast: e.target.checked })
                    }
                    className="accent-deep-navy"
                  />
                  Highlight Popular
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-outline-variant/25">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2 text-sm font-medium border border-outline-variant rounded-lg text-deep-navy"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-4 py-2 text-sm font-semibold bg-deep-navy text-white rounded-lg hover:bg-deep-navy/90 disabled:opacity-50"
                >
                  {savingProduct ? "Saving..." : editingProductId ? "Save Changes" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-ink-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 space-y-4 border border-outline-variant/40 shadow-xl">
            <h2 className="text-base font-semibold text-deep-navy">Delete product?</h2>
            <p className="text-sm text-on-surface-variant">
              Are you sure you want to remove <strong>{deleteTarget.title}</strong> from your catalog?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm border border-outline-variant rounded-lg text-deep-navy"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteProduct}
                className="px-4 py-2 text-sm font-semibold bg-error text-white rounded-lg hover:bg-error/90"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COLLECTION CREATE / EDIT MODAL */}
      {showCollectionModal && (
        <div className="fixed inset-0 z-50 bg-ink-black/40 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 my-8 border border-outline-variant/40 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-deep-navy">
                {editingCollectionId ? "Edit Collection Card" : "New Collection Card"}
              </h2>
              <button
                onClick={() => setShowCollectionModal(false)}
                className="p-1 text-outline hover:text-deep-navy"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCollection} className="space-y-4">
              {collectionForm.imageUrl && (
                <div className="aspect-[16/9] rounded-lg overflow-hidden bg-surface-container border border-outline-variant/30">
                  <img
                    src={collectionForm.imageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-deep-navy mb-1">
                  Card Title *
                </label>
                <input
                  required
                  value={collectionForm.title}
                  onChange={(e) => setCollectionForm({ ...collectionForm, title: e.target.value })}
                  placeholder="e.g., Tech Essentials"
                  className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-deep-navy">
                      Linked Category *
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowNewCategoryInput((v) => !v)}
                      className="text-[11px] font-semibold text-deep-navy hover:underline"
                    >
                      {showNewCategoryInput ? "Cancel" : "+ New Category"}
                    </button>
                  </div>
                  {showNewCategoryInput ? (
                    <div className="flex gap-1.5">
                      <input
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="e.g., Templates"
                        className="flex-1 min-w-0 px-3 py-2 border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
                      />
                      <button
                        type="button"
                        disabled={creatingCategory}
                        onClick={() => handleCreateCategory("collection")}
                        className="px-3 py-2 bg-deep-navy text-white rounded-lg text-xs font-semibold disabled:opacity-50"
                      >
                        {creatingCategory ? "..." : "Add"}
                      </button>
                    </div>
                  ) : (
                    <select
                      required
                      value={collectionForm.category}
                      onChange={(e) =>
                        setCollectionForm({ ...collectionForm, category: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm bg-white focus:outline-none focus:border-deep-navy"
                    >
                      <option value="">Select category...</option>
                      {!existingCategories.includes(collectionForm.category) &&
                        collectionForm.category && (
                          <option value={collectionForm.category}>
                            {collectionForm.category}
                          </option>
                        )}
                      {existingCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-deep-navy mb-1">
                    Display Slot (1 = Large)
                  </label>
                  <select
                    value={collectionForm.order}
                    onChange={(e) =>
                      setCollectionForm({ ...collectionForm, order: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm bg-white focus:outline-none focus:border-deep-navy"
                  >
                    <option value="1">Slot 1 (Large Left)</option>
                    <option value="2">Slot 2 (Top Right)</option>
                    <option value="3">Slot 3 (Bottom Right)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-deep-navy">
                    Collection Image *
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-outline-variant/60 rounded-md text-[11px] font-semibold text-deep-navy cursor-pointer hover:bg-surface-container">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingField === "collectionImage" ? "Uploading..." : "Upload Image"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      disabled={uploadingField !== null}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadMedia(file, "collectionImage");
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                <p className="text-[11px] text-outline">
                  {collectionForm.order === "1" ? (
                    <>
                      Slot 1 (Large Left) recommended size: <strong>1200 &times; 900 px</strong> (4:3) &bull; JPG, PNG, WebP &bull; max 10 MB
                    </>
                  ) : (
                    <>
                      Slot {collectionForm.order} (Right Stack) recommended size: <strong>800 &times; 600 px</strong> (4:3) &bull; JPG, PNG, WebP &bull; max 10 MB
                    </>
                  )}
                </p>
                <input
                  required
                  value={collectionForm.imageUrl}
                  onChange={(e) =>
                    setCollectionForm({ ...collectionForm, imageUrl: e.target.value })
                  }
                  placeholder="Upload a file above or paste image URL (https://...)"
                  className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-deep-navy mb-1">
                  Subtitle (optional, shown on large card)
                </label>
                <input
                  value={collectionForm.subtitle}
                  onChange={(e) =>
                    setCollectionForm({ ...collectionForm, subtitle: e.target.value })
                  }
                  placeholder="Explore Collection"
                  className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:border-deep-navy"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-outline-variant/25">
                <button
                  type="button"
                  onClick={() => setShowCollectionModal(false)}
                  className="px-4 py-2 text-sm font-medium border border-outline-variant rounded-lg text-deep-navy"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCollection}
                  className="px-4 py-2 text-sm font-semibold bg-deep-navy text-white rounded-lg hover:bg-deep-navy/90 disabled:opacity-50"
                >
                  {savingCollection
                    ? "Saving..."
                    : editingCollectionId
                      ? "Save Changes"
                      : "Save Card"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE COLLECTION CONFIRM MODAL */}
      {deleteCollectionTarget && (
        <div className="fixed inset-0 z-50 bg-ink-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 space-y-4 border border-outline-variant/40 shadow-xl">
            <h2 className="text-base font-semibold text-deep-navy">Delete collection card?</h2>
            <p className="text-sm text-on-surface-variant">
              Remove <strong>{deleteCollectionTarget.title}</strong> from your Home page?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteCollectionTarget(null)}
                className="px-4 py-2 text-sm border border-outline-variant rounded-lg text-deep-navy"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteCollection}
                className="px-4 py-2 text-sm font-semibold bg-error text-white rounded-lg hover:bg-error/90"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
