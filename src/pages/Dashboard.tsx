import React, { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { LayoutDashboard, Package, ShoppingCart, ShoppingBag, Plus, Edit, Trash, Check, X, Users, Link as LinkIcon, LogOut, Upload, TrendingUp, Image as ImageIcon, DollarSign, Tag, Info, Box, Printer, Globe, Palette, ToggleLeft, FileText, Bell, Inbox, Settings, FileSpreadsheet, Ticket, Terminal, PhoneCall, Megaphone, Store, MessageCircle, ExternalLink, Sparkles, SlidersHorizontal, Star, Split, ShieldCheck, RefreshCw, Layers } from 'lucide-react';
import { ContactSettingsTab } from '../components/admin/ContactSettingsTab';
import { SiteSettingsTab } from '../components/admin/SiteSettingsTab';
import { GoogleSheetsTab } from '../components/admin/GoogleSheetsTab';
import { CouponsTab } from '../components/admin/CouponsTab';
import { ThemeSettingsTab } from '../components/admin/ThemeSettingsTab';
import { FeatureTogglesTab } from '../components/admin/FeatureTogglesTab';
import { ContentTab } from '../components/admin/ContentTab';
import { MarketingTab } from '../components/admin/MarketingTab';
import { MessagesTab } from '../components/admin/MessagesTab';
import { HomepageBuilderTab } from '../components/admin/HomepageBuilderTab';
import { OverviewTab } from '../components/admin/OverviewTab';
import { SalesReportsTab } from '../components/admin/SalesReportsTab';
import { OrdersTab } from '../components/admin/OrdersTab';
import { LogsTab } from '../components/admin/LogsTab';
import { PromoCampaignsTab } from '../components/admin/PromoCampaignsTab';
import { PackagingStudioTab } from '../components/admin/PackagingStudioTab';
import { Product, OrderStatus, Order, Seller } from '../types';
import { formatPrice } from '../utils';
import { loginWithGoogle, logout } from '../firebase';
import { uploadToCloudinary } from '../services/cloudinaryService';
import { logSystemError } from '../services/loggingService';
import { formatNewProductWhatsAppMessage, formatStockUpdateWhatsAppMessage, sendWhatsAppNotification, createWhatsAppUrl } from '../services/whatsappService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { printOrders, downloadInvoiceHtmlFile } from '../utils/printInvoice';
import { downloadOrderPdf } from '../utils/pdfGenerator';
import { InvoiceModal } from '../components/admin/InvoiceModal';
import { MassProductImportModal } from '../components/admin/MassProductImportModal';
import { QuickCatalogAlignerModal } from '../components/admin/QuickCatalogAlignerModal';
import { ManualProductAssignerModal } from '../components/admin/ManualProductAssignerModal';
import { GroundedAiReviewModal, GroundedAiDetectionResult } from '../components/admin/GroundedAiReviewModal';
import { BackgroundJobsPanel } from '../components/admin/BackgroundJobsPanel';
import { BatchProgressBanner } from '../components/admin/BatchProgressBanner';
import { SEO } from '../components/SEO';
import { ListOrdered } from 'lucide-react';
import { CatalogBatchJob } from '../services/types';
import { LandingShoeOrderPanel } from '../components/admin/LandingShoeOrderPanel';
import { pinProductFirst, removeFeaturedProduct, sanitizeFeaturedIds } from '../utils/productOrder';
import { getColorSwatchStyle, getPrimaryHexForColorName, hasLightColorSwatch } from '../utils/colorResolver';

export function Dashboard({ role }: { role: 'admin' | 'seller' }) {
  const { sellerId } = useParams<{ sellerId: string }>();
  const { 
    products: allProducts, 
    orders: allOrders, 
    sellers, 
    addProduct, 
    updateProduct, 
    deleteProduct, 
    deleteProductsBatch,
    updateOrderStatus, 
    addSeller, 
    updateSeller, 
    deleteSeller, 
    currentUser, 
    isAdmin, 
    currentSellerId: authorizedSellerId, 
    unreadOrdersCount, 
    markOrdersAsRead, 
    loading,
    hasMoreProducts,
    ensureAllProductsLoaded,
    siteSettings,
    updateSiteSettings,
    announcements,
    contactMessages,
    setIsAuthModalOpen
  } = useStore();
  
  const currentSellerId = role === 'seller' ? sellerId : null;
  const currentSeller = currentSellerId ? sellers.find(s => s.id === currentSellerId) : null;

  const [activeTab, setActiveTab] = useState<
    'overview' | 'products' | 'inventory' | 'orders' | 'sellers' | 'sales-reports' |
    'contact-details' | 'site-settings' | 'theme-settings' | 'feature-toggles' | 'content' | 'announcements' | 'messages' | 'homepage-builder' | 'landing-order' | 'google-sheets' | 'coupons' | 'logs' | 'promo-campaigns' | 'packaging'
  >('overview');
  const [selectedSellerForReport, setSelectedSellerForReport] = useState<string | 'all'>('all');
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [isManualAssignerOpen, setIsManualAssignerOpen] = useState(false);
  const [isMassImportOpen, setIsMassImportOpen] = useState(false);
  const [reviewBatchJob, setReviewBatchJob] = useState<CatalogBatchJob | null>(null);
  const [isQuickAlignerOpen, setIsQuickAlignerOpen] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState<Set<string>>(new Set());
  const [isBatchDeleting, setIsBatchDeleting] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [invoiceModalOrder, setInvoiceModalOrder] = useState<Order | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isScanningEditImage, setIsScanningEditImage] = useState(false);
  const [editAiReview, setEditAiReview] = useState<{
    image: string;
    detected: GroundedAiDetectionResult;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  
  const [isAddingSeller, setIsAddingSeller] = useState(false);
  const [editingSeller, setEditingSeller] = useState<Seller | null>(null);
  const [sellerFormData, setSellerFormData] = useState<Partial<Seller>>({
    name: '', email: '', status: 'Active'
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '', brand: '', price: 0, originalPrice: 0, image: '', images: [], category: 'Sneakers', gender: 'Unisex', color: '', colors: [], description: '', inStock: true, stock: 0, sellerId: ''
  });

  const [newColor, setNewColor] = useState({ name: '', hex: '#18181b' });
  const [manualHexEdited, setManualHexEdited] = useState(false);

  useEffect(() => {
    if ((isAdmin || currentSellerId) && hasMoreProducts) {
      void ensureAllProductsLoaded();
    }
  }, [isAdmin, currentSellerId, hasMoreProducts, ensureAllProductsLoaded]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
        <SEO title={role === 'admin' ? 'Admin Portal' : 'Seller Portal'} noindex />
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-zinc-500 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (role === 'admin' && !isAdmin) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
        <SEO title="Admin Portal" noindex />
        <div className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm text-center max-w-md w-full">
          <div className="w-16 h-16 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <LayoutDashboard className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-900 mb-2">Admin Access Required</h2>
          <p className="text-zinc-500 mb-6">Please sign in with an authorized administrator account to access this portal.</p>
          <button 
            onClick={() => setIsAuthModalOpen(true)}
            className="w-full py-3 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800 transition-colors"
          >
            Sign In / Sign Up
          </button>
        </div>
      </div>
    );
  }

  if (role === 'seller' && (!currentSellerId || !currentSeller || currentSellerId !== authorizedSellerId)) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
        <SEO title="Seller Portal" noindex />
        <div className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm text-center max-w-md w-full">
          <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <X className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-900 mb-2">Invalid Seller Link</h2>
          <p className="text-zinc-500 mb-6">
            This seller link is invalid, has expired, or belongs to a different account. 
            Please ensure you are logged in with the correct email address.
          </p>
          <a 
            href="/"
            className="inline-block w-full py-3 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800 transition-colors"
          >
            Return to Home
          </a>
        </div>
      </div>
    );
  }

  const products = role === 'admin' 
    ? allProducts 
    : allProducts.filter(p => p.sellerId === currentSellerId);

  const orders = role === 'admin'
    ? allOrders
    : allOrders.filter(o => o.items.some(item => item.sellerId === currentSellerId));

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, isGallery = false) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingImage(true);
    setError(null);
    try {
      if (isGallery) {
        const uploadPromises = Array.from(files).map(file => uploadToCloudinary(file));
        const results = await Promise.all(uploadPromises);
        const newImages = results.map(r => r.secure_url);
        setFormData({ ...formData, images: [...(formData.images || []), ...newImages] });
      } else {
        const result = await uploadToCloudinary(files[0]);
        setFormData({ ...formData, image: result.secure_url });
      }
    } catch (err: any) {
      console.error("Error uploading image:", err);
      setError(err.message || "Failed to upload image. Please check your Cloudinary credentials.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const removeGalleryImage = (index: number) => {
    const newImages = [...(formData.images || [])];
    newImages.splice(index, 1);
    setFormData({ ...formData, images: newImages });
  };

  const handleMakeHeroImage = (angleUrl: string, index: number) => {
    const currentHero = formData.image;
    const newGallery = (formData.images || []).filter((_, i) => i !== index);
    if (currentHero) {
      newGallery.unshift(currentHero);
    }
    setFormData(prev => ({
      ...prev,
      image: angleUrl,
      images: newGallery
    }));
    setSuccess("Promoted angle to Main Hero Image!");
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleDetachGalleryImage = async (angleUrl: string, index: number) => {
    // 1. Remove from current product images
    const newGallery = (formData.images || []).filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, images: newGallery }));

    // 2. Create standalone product
    try {
      const targetSellerId = formData.sellerId || (role === 'seller' ? (currentSellerId || '') : (sellers[0]?.id || 'seller-official'));
      const newProduct: Product = {
        id: `prod_${Date.now()}_detach_${Math.random().toString(36).substring(2, 7)}`,
        name: `Detached Shoe (from ${formData.name || 'Group'})`,
        brand: formData.brand || 'Solemate',
        category: formData.category || 'Sneakers',
        gender: formData.gender || 'Unisex',
        price: formData.price || 5500,
        originalPrice: formData.originalPrice || 6800,
        image: angleUrl,
        images: [],
        color: formData.color || 'Multi-Color',
        colors: [],
        description: `Detached photo: ${formData.description || 'Authentic footwear item.'}`,
        inStock: true,
        stock: 10,
        sellerId: targetSellerId,
        isNew: true
      };

      await addProduct(newProduct);
      setSuccess(`Detached photo into its own product "${newProduct.name}"!`);
      setTimeout(() => setSuccess(null), 4000);
    } catch (err: any) {
      console.error("Error detaching photo to new product:", err);
      setError(err.message || "Failed to detach photo into new product.");
    }
  };

  const handleScanCurrentProductImage = async () => {
    if (!formData.image) {
      setError("Please add an image first before running AI verification.");
      return;
    }
    setIsScanningEditImage(true);
    setError(null);
    try {
      const res = await fetch('/api/catalog/ai-align-shoe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: formData.image,
          currentName: formData.name || '',
          geminiApiKey: siteSettings?.geminiApiKey || ''
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success || !data.detected) {
        if (data.needsApiKey || (data.error && data.error.toLowerCase().includes('api key'))) {
          throw new Error('Gemini API key is required on production. Please open Site Settings tab and enter your free key under Google Gemini AI Credentials.');
        }
        throw new Error(data.error || 'Failed to authenticate shoe photo');
      }

      setEditAiReview({
        image: formData.image,
        detected: data.detected
      });
    } catch (err: any) {
      console.error("AI Scan Error:", err);
      setError(err.message || "Failed to inspect shoe photo. Please try again.");
    } finally {
      setIsScanningEditImage(false);
    }
  };

  const handleAcceptEditAiMatch = (detected: GroundedAiDetectionResult) => {
    setFormData(prev => ({
      ...prev,
      name: detected.name || prev.name,
      brand: detected.brand || prev.brand,
      category: detected.category || prev.category,
      gender: (detected.gender as any) || prev.gender,
      color: detected.color || prev.color,
      price: detected.price || prev.price,
      originalPrice: detected.originalPrice || prev.originalPrice,
      description: detected.description || prev.description
    }));
    setEditAiReview(null);
    setSuccess(`AI Verified: "${detected.name}" applied with ${detected.confidence} confidence!`);
    setTimeout(() => setSuccess(null), 4000);
  };

  const addColorVariant = () => {
    const trimmedName = newColor.name.trim();
    if (!trimmedName) return;
    const resolvedHex = manualHexEdited
      ? newColor.hex
      : getPrimaryHexForColorName(trimmedName, newColor.hex);
    const variant = { name: trimmedName, hex: resolvedHex, images: [] };
    setFormData({ ...formData, colors: [...(formData.colors || []), variant] });
    setNewColor({ name: '', hex: '#18181b' });
    setManualHexEdited(false);
  };

  const removeColorVariant = (index: number) => {
    const newColors = [...(formData.colors || [])];
    newColors.splice(index, 1);
    setFormData({ ...formData, colors: newColors });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!formData.image) {
      setError("Please upload an image or provide an image URL for the product.");
      return;
    }
    try {
      let assignedSellerId = formData.sellerId;
      if (role === 'seller' && currentSellerId) {
        assignedSellerId = currentSellerId;
      } else if (role === 'admin') {
        if (!assignedSellerId) {
          assignedSellerId = sellers[0]?.id || 'seller-official';
        }
      }

      const productData: any = {
        ...formData,
        sellerId: assignedSellerId,
        id: editingProduct ? editingProduct.id : Math.random().toString(36).substr(2, 9),
        isNew: !editingProduct,
      };

      if (editingProduct) {
        await updateProduct(editingProduct.id, productData);
        setSuccess("Product updated successfully!");

        // Trigger WhatsApp stock alert to Admin if stock changed
        if (editingProduct.stock !== productData.stock && siteSettings?.whatsappStockAlerts !== false) {
          const adminPhone = siteSettings?.adminWhatsAppNumber || siteSettings?.whatsappNumber || '';
          const msg = formatStockUpdateWhatsAppMessage(productData, editingProduct.stock, productData.stock);
          sendWhatsAppNotification({
            type: 'stock_update',
            recipientRole: 'admin',
            targetPhone: adminPhone,
            message: msg,
            metadata: { productId: productData.id, oldStock: editingProduct.stock, newStock: productData.stock }
          }).catch(() => {});
        }
      } else {
        await addProduct(productData as Product);
        setSuccess("Product created successfully!");

        // Trigger WhatsApp new product alert to Admin
        if (siteSettings?.whatsappNewProductAlerts !== false) {
          const sellerObj = sellers.find(s => s.id === assignedSellerId);
          const adminPhone = siteSettings?.adminWhatsAppNumber || siteSettings?.whatsappNumber || '';
          const msg = formatNewProductWhatsAppMessage(productData, sellerObj?.name || 'Solemate Official');
          sendWhatsAppNotification({
            type: 'new_product',
            recipientRole: 'admin',
            targetPhone: adminPhone,
            message: msg,
            metadata: { productId: productData.id, name: productData.name }
          }).catch(() => {});
        }
      }

      setIsAddingProduct(false);
      setEditingProduct(null);
      setFormData({ name: '', brand: '', price: 0, originalPrice: 0, image: '', images: [], category: 'Sneakers', gender: 'Unisex', color: '', colors: [], description: '', inStock: true, stock: 10, sellerId: role === 'seller' ? (currentSellerId || '') : (sellers[0]?.id || 'seller-official') });
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error("Error saving product:", err);
      logSystemError('firebase', `Failed to save product: ${err.message}`, { formData }, 'error');
      setError(err.message || "Failed to save product.");
    }
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    try {
      await deleteProduct(productToDelete);
      setSuccess("Product deleted successfully!");
      setProductToDelete(null);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error("Error deleting product:", err);
      logSystemError('firebase', `Failed to delete product: ${err.message}`, { productToDelete }, 'error');
      setError("Failed to delete product.");
    }
  };

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setFormData({
      ...p,
      sellerId: p.sellerId || (role === 'seller' ? currentSellerId || '' : sellers[0]?.id || 'seller-official')
    });
    setIsAddingProduct(true);
  };

  const startAddProduct = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      brand: '',
      price: 0,
      originalPrice: 0,
      image: '',
      images: [],
      category: 'Sneakers',
      gender: 'Unisex',
      color: '',
      colors: [],
      description: '',
      inStock: true,
      stock: 10,
      sellerId: role === 'seller' ? (currentSellerId || '') : (sellers[0]?.id || 'seller-official')
    });
    setIsAddingProduct(true);
  };

  const handleSaveSeller = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSeller) {
      updateSeller(editingSeller.id, sellerFormData);
    } else {
      addSeller({
        ...sellerFormData,
        id: `seller-${Math.random().toString(36).substr(2, 9)}`,
        joinedDate: new Date().toISOString().split('T')[0],
      } as Seller);
    }
    setIsAddingSeller(false);
    setEditingSeller(null);
    setSellerFormData({ name: '', email: '', status: 'Active' });
  };

  const openEditSeller = (s: Seller) => {
    setEditingSeller(s);
    setSellerFormData(s);
    setIsAddingSeller(true);
  };

  const copySellerLink = (id: string) => {
    const url = `${window.location.origin}/seller/${id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handlePrintInvoice = (order: Order) => {
    if (!order) return;
    printOrders(order, siteSettings || undefined);
  };

  const handlePreviewInvoice = (order: Order) => {
    if (!order) return;
    setInvoiceModalOrder(order);
  };

  const handlePrintAllInvoices = (ordersToPrint?: Order[]) => {
    const targetOrders = ordersToPrint && ordersToPrint.length > 0 ? ordersToPrint : orders;
    if (!targetOrders || targetOrders.length === 0) {
      setError('No orders currently available to print.');
      setTimeout(() => setError(null), 3500);
      return;
    }
    printOrders(targetOrders, siteSettings || undefined);
  };



  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter(o => o.status === 'Pending').length;

  // Prepare chart data (last 7 days)
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const dayRevenue = orders
      .filter(o => o.status !== 'Cancelled' && new Date(o.date).toDateString() === date.toDateString())
      .reduce((acc, o) => acc + o.total, 0);
    return { name: dateStr, revenue: dayRevenue };
  });

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col md:flex-row">
      <SEO title={role === 'admin' ? 'Admin Portal' : 'Seller Portal'} noindex />
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-zinc-900 text-white flex flex-col print:hidden">
        <div className="p-6 border-b border-zinc-800">
          <h2 className="text-xl font-bold text-white">
            {role === 'admin' ? 'Admin Portal' : 'Seller Portal'}
          </h2>
          <p className="text-zinc-400 text-sm mt-1">Manage your store</p>
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
          <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 ml-4">Main Menu</div>
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'overview' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
          >
            <LayoutDashboard className="w-5 h-5" /> Overview
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'products' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
          >
            <Package className="w-5 h-5" /> Products
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'inventory' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
          >
            <Box className="w-5 h-5" /> Inventory
          </button>
          <button
            onClick={() => {
              setActiveTab('orders');
              if (role === 'seller') markOrdersAsRead();
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'orders' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
          >
            <ShoppingCart className="w-5 h-5" /> Orders
            {role === 'seller' && unreadOrdersCount > 0 && activeTab !== 'orders' && (
              <span className="ml-auto bg-orange-600 text-white text-[10px] font-black px-2 py-1 rounded-full animate-bounce shadow-lg shadow-orange-600/20">
                {unreadOrdersCount} NEW
              </span>
            )}
            {role === 'admin' && pendingOrders > 0 && (
              <span className="ml-auto bg-orange-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">{pendingOrders}</span>
            )}
          </button>
          {role === 'admin' && (
            <button
              onClick={() => setActiveTab('sellers')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'sellers' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
            >
              <Users className="w-5 h-5" /> Sellers
            </button>
          )}

          <button
            onClick={() => setActiveTab('sales-reports')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-colors ${activeTab === 'sales-reports' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
          >
            <span className="flex items-center gap-3">
              <FileSpreadsheet className="w-5 h-5" /> Sales Reports
            </span>
            <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${activeTab === 'sales-reports' ? 'bg-white/20 text-white' : 'bg-orange-500/10 text-orange-400'}`}>
              REPORTS
            </span>
          </button>

          {role === 'admin' && (
            <>
              <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mt-6 mb-2 ml-4">Settings & Site</div>
              <button
                onClick={() => setActiveTab('contact-details')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-colors ${activeTab === 'contact-details' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
              >
                <span className="flex items-center gap-3">
                  <PhoneCall className="w-5 h-5" /> Contact Details
                </span>
                <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${activeTab === 'contact-details' ? 'bg-white/20 text-white' : 'bg-orange-500/10 text-orange-400'}`}>
                  Easy
                </span>
              </button>
              <button
                onClick={() => setActiveTab('site-settings')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'site-settings' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
              >
                <Settings className="w-5 h-5" /> Full Site Settings
              </button>
              <button
                onClick={() => setActiveTab('google-sheets')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'google-sheets' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
              >
                <FileSpreadsheet className="w-5 h-5" /> Google Sheets Sync
              </button>
              <button
                onClick={() => setActiveTab('coupons')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'coupons' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
              >
                <Ticket className="w-5 h-5" /> Coupon Codes
              </button>
              <button
                onClick={() => setActiveTab('theme-settings')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'theme-settings' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
              >
                <Palette className="w-5 h-5" /> Theme Editor
              </button>
              <button
                onClick={() => setActiveTab('feature-toggles')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'feature-toggles' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
              >
                <ToggleLeft className="w-5 h-5" /> Feature Toggles
              </button>

              <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mt-6 mb-2 ml-4">System & Diagnostics</div>
              <button
                onClick={() => setActiveTab('logs')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'logs' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
              >
                <Terminal className="w-5 h-5" /> Diagnostics Logs
              </button>

              <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mt-6 mb-2 ml-4">Content & Marketing</div>
              <button
                onClick={() => setActiveTab('promo-campaigns')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-colors ${activeTab === 'promo-campaigns' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
              >
                <span className="flex items-center gap-3">
                  <Megaphone className="w-5 h-5" /> Ads & Promos
                </span>
                <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${activeTab === 'promo-campaigns' ? 'bg-white/20 text-white' : 'bg-orange-500 text-white font-bold'}`}>
                  NEW
                </span>
              </button>
              <button
                onClick={() => setActiveTab('packaging')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-colors ${activeTab === 'packaging' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
              >
                <span className="flex items-center gap-3">
                  <ShoppingBag className="w-5 h-5" /> Packaging & Bags
                </span>
              </button>
              <button
                onClick={() => setActiveTab('content')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'content' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
              >
                <FileText className="w-5 h-5" /> Pages & Content
              </button>
              <button
                onClick={() => setActiveTab('homepage-builder')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'homepage-builder' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
              >
                <LayoutDashboard className="w-5 h-5" /> Homepage Builder
              </button>
              <button
                onClick={() => setActiveTab('landing-order')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-colors ${activeTab === 'landing-order' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
              >
                <span className="flex items-center gap-3">
                  <ListOrdered className="w-5 h-5" /> Landing Shoe Order
                </span>
                {sanitizeFeaturedIds(allProducts, siteSettings?.featuredProductIds).length > 0 && (
                  <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md tabular-nums ${activeTab === 'landing-order' ? 'bg-white/20 text-white' : 'bg-orange-500/20 text-orange-400'}`}>
                    {sanitizeFeaturedIds(allProducts, siteSettings?.featuredProductIds).length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('announcements')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'announcements' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
              >
                <Bell className="w-5 h-5" /> Announcements
              </button>
              <button
                onClick={() => setActiveTab('messages')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'messages' ? 'bg-orange-500 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
              >
                <Inbox className="w-5 h-5" /> Messages
              </button>
            </>
          )}
          
          <div className="mt-auto pt-8">
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-red-500 hover:bg-red-500/10"
            >
              <LogOut className="w-5 h-5" /> Sign Out
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 md:p-10 overflow-y-auto">
        {success && (
          <div className="fixed top-6 right-6 z-[100] animate-in slide-in-from-right duration-300">
            <div className="bg-emerald-500 text-white px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3">
              <Check className="w-5 h-5" />
              <p className="font-bold">{success}</p>
              <button onClick={() => setSuccess(null)} className="ml-2 hover:bg-white/20 rounded-lg p-1 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {productToDelete && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
              <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Trash className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black text-zinc-900 text-center mb-2">Delete Product?</h2>
              <p className="text-zinc-500 text-center mb-8">This action cannot be undone. Are you sure you want to remove this product from your store?</p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setProductToDelete(null)}
                  className="flex-1 py-4 rounded-2xl font-bold text-zinc-600 hover:bg-zinc-100 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 py-4 bg-rose-500 text-white rounded-2xl font-black hover:bg-rose-600 transition-all shadow-lg shadow-rose-200 active:scale-95"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Sticky Real-Time AI Batch Progress Monitor */}
        {role === 'admin' && (
          <BatchProgressBanner
            onOpenJobReview={(job) => {
              setReviewBatchJob(job);
              setIsMassImportOpen(true);
            }}
          />
        )}

        {activeTab === 'overview' && (
          <OverviewTab role={role} onNavigateToReports={() => setActiveTab('sales-reports')} />
        )}

        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-black text-zinc-900 tracking-tight">Products</h1>
                <p className="text-sm text-zinc-500 font-medium">Manage footwear inventory, pricing, and catalog</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {role === 'admin' && (
                  <>
                    <button
                      onClick={() => setActiveTab('landing-order')}
                      className="flex items-center gap-2 bg-orange-50 border border-orange-200 hover:border-orange-400 text-orange-700 px-4 py-3 rounded-2xl font-bold transition-all shadow-xs active:scale-95 cursor-pointer text-sm"
                      title="Choose which shoes appear first on the landing page"
                    >
                      <ListOrdered className="w-4 h-4 text-orange-500" />
                      <span>Landing Shoe Order</span>
                    </button>
                    <button
                      onClick={() => setIsManualAssignerOpen(true)}
                      className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-2xl font-bold transition-all shadow-md shadow-emerald-600/20 active:scale-95 cursor-pointer text-sm"
                      title="Fast, zero-cost manual photo assigner (no AI fees, zero timeouts)"
                    >
                      <Layers className="w-4 h-4 text-emerald-200" />
                      <span>Manual Photo Assigner</span>
                    </button>
                    <button
                      onClick={() => setIsQuickAlignerOpen(true)}
                      className="flex items-center gap-2 bg-white border border-zinc-200 hover:border-zinc-400 text-zinc-900 px-4 py-3 rounded-2xl font-bold transition-all shadow-sm active:scale-95 cursor-pointer text-sm"
                      title="Rapidly rename shoes, swap photos, or batch edit"
                    >
                      <SlidersHorizontal className="w-4 h-4 text-orange-500" />
                      <span>Quick Visual Aligner</span>
                    </button>
                    <button
                      onClick={() => setIsMassImportOpen(true)}
                      className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-4 py-3 rounded-2xl font-bold transition-all border border-zinc-700 active:scale-95 cursor-pointer text-sm"
                      title="Optional AI auto-grouping import"
                    >
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>AI Import (Optional)</span>
                    </button>
                  </>
                )}
                <button
                  onClick={startAddProduct}
                  className="flex items-center gap-2 bg-zinc-900 text-white px-5 py-3 rounded-2xl hover:bg-zinc-800 transition-all shadow-lg shadow-zinc-200 active:scale-95 text-sm"
                >
                  <Plus className="w-4 h-4" /> 
                  <span className="font-black">Add Product</span>
                </button>
              </div>
            </div>

            {/* Background AI Auto-Catalog Jobs Monitor */}
            {role === 'admin' && (
              <BackgroundJobsPanel
                onOpenJobReview={(job) => {
                  setReviewBatchJob(job);
                  setIsMassImportOpen(true);
                }}
              />
            )}

            {isAddingProduct && (
              <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                <div className="bg-white rounded-[2rem] w-full max-w-5xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                  <div className="p-6 md:p-8 border-b border-zinc-100 flex justify-between items-center bg-white sticky top-0 z-10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center">
                        {editingProduct ? <Edit className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                      </div>
                      <div>
                        <h2 className="text-2xl font-black text-zinc-900">{editingProduct ? 'Edit Product' : 'New Product'}</h2>
                        <p className="text-sm text-zinc-500">Fill in the details below to {editingProduct ? 'update' : 'create'} your product</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setIsAddingProduct(false)} 
                      className="p-3 hover:bg-zinc-100 rounded-2xl transition-colors text-zinc-400 hover:text-zinc-900"
                    >
                      <X className="w-6 h-6"/>
                    </button>
                  </div>

                  <form id="product-form" onSubmit={handleSaveProduct} className="p-6 md:p-8 space-y-8 max-h-[70vh] overflow-y-auto">
                    {error && (
                      <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in duration-200">
                        <X className="w-5 h-5 flex-shrink-0" />
                        <p className="text-sm font-bold">{error}</p>
                      </div>
                    )}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* Left Column: Image Upload */}
                      <div className="lg:col-span-4 space-y-6">
                        <div className="space-y-4">
                          <label className="block text-sm font-bold text-zinc-900 uppercase tracking-wider">Main Image</label>
                          <div className="relative group">
                            <div className={`aspect-square rounded-[2rem] overflow-hidden border-2 border-dashed transition-all flex flex-col items-center justify-center gap-4 ${formData.image ? 'border-zinc-200 bg-zinc-50' : 'border-zinc-300 bg-zinc-50 hover:border-orange-500 hover:bg-orange-50'}`}>
                              {formData.image ? (
                                <>
                                  <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button 
                                      type="button"
                                      onClick={() => setFormData({...formData, image: ''})}
                                      className="p-3 bg-red-500 text-white rounded-2xl hover:bg-red-600 transition-colors shadow-lg"
                                    >
                                      <Trash className="w-5 h-5" />
                                    </button>
                                  </div>
                                </>
                              ) : (
                                <div className="text-center p-6">
                                  <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4 text-zinc-400 group-hover:text-orange-500 transition-colors">
                                    <ImageIcon className="w-8 h-8" />
                                  </div>
                                  <p className="text-sm font-bold text-zinc-900 mb-1 text-center">Upload Photo</p>
                                </div>
                              )}
                              
                              {isUploadingImage && (
                                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
                                  <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                                </div>
                              )}
                            </div>
                            <input 
                              type="file" 
                              accept="image/*" 
                              onChange={(e) => handleImageUpload(e)} 
                              disabled={isUploadingImage}
                              className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed" 
                            />
                          </div>

                          {/* Grounded AI Inspection Button */}
                          {formData.image && (
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={handleScanCurrentProductImage}
                                disabled={isScanningEditImage}
                                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white rounded-2xl font-black text-xs hover:brightness-110 active:scale-95 transition-all shadow-md shadow-emerald-200 disabled:opacity-50 cursor-pointer"
                              >
                                {isScanningEditImage ? (
                                  <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    <span>Inspecting Shoe Logos & Box...</span>
                                  </>
                                ) : (
                                  <>
                                    <Sparkles className="w-4 h-4 text-emerald-200 animate-pulse" />
                                    <span>AI Verify & Auto-Fill from Photo</span>
                                  </>
                                )}
                              </button>
                              <p className="text-[10px] text-zinc-500 mt-1.5 text-center leading-tight">
                                Inspects visible brand emblems, shoebox text, and silhouette with 100% visual ground check.
                              </p>
                            </div>
                          )}

                          {/* Direct Image URL input fallback */}
                          <div className="space-y-1.5 pt-2">
                            <div className="flex items-center justify-between">
                              <label className="text-[11px] font-black uppercase text-zinc-400 tracking-wider">
                                Or Paste Image URL
                              </label>
                              <button
                                type="button"
                                onClick={() => setFormData({...formData, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'})}
                                className="text-[10px] font-bold text-orange-600 hover:underline"
                              >
                                Sample Shoe
                              </button>
                            </div>
                            <input
                              type="url"
                              placeholder="https://images.unsplash.com/... or CDN link"
                              value={formData.image || ''}
                              onChange={(e) => setFormData({...formData, image: e.target.value})}
                              className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none"
                            />
                            <p className="text-[10px] text-zinc-400">
                              Use this if Cloudinary upload fails or credentials need setup.
                            </p>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <label className="block text-sm font-bold text-zinc-900 uppercase tracking-wider">
                              Gallery Images ({formData.images?.length || 0})
                            </label>
                            <span className="text-[10px] font-bold text-zinc-400">
                              Hero • Detach • Delete
                            </span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                            {formData.images?.map((img, idx) => (
                              <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden group border border-zinc-200 bg-zinc-100 shadow-2xs">
                                <img src={img} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                                
                                {/* Overlay with actions */}
                                <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-1.5">
                                  <div className="flex justify-end">
                                    <button 
                                      type="button"
                                      onClick={() => removeGalleryImage(idx)}
                                      title="Delete misaligned photo"
                                      className="p-1.5 bg-rose-600/90 hover:bg-rose-700 text-white rounded-lg transition-colors cursor-pointer shadow-xs"
                                    >
                                      <Trash className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => handleMakeHeroImage(img, idx)}
                                      title="Promote to Main Primary Image"
                                      className="flex-1 py-1 px-1 bg-amber-500/95 hover:bg-amber-600 text-white rounded-lg text-[9px] font-black flex items-center justify-center gap-0.5 transition-colors cursor-pointer shadow-xs"
                                    >
                                      <Star className="w-3 h-3 fill-white" />
                                      <span>Hero</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDetachGalleryImage(img, idx)}
                                      title="Detach photo into a brand-new independent shoe listing"
                                      className="flex-1 py-1 px-1 bg-emerald-600/95 hover:bg-emerald-700 text-white rounded-lg text-[9px] font-black flex items-center justify-center gap-0.5 transition-colors cursor-pointer shadow-xs"
                                    >
                                      <Split className="w-3 h-3" />
                                      <span>Detach</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                            <label className="aspect-square rounded-2xl border-2 border-dashed border-zinc-200 hover:border-orange-500 hover:bg-orange-50/50 flex flex-col items-center justify-center cursor-pointer transition-colors">
                              <Plus className="w-6 h-6 text-zinc-400" />
                              <span className="text-[10px] font-bold text-zinc-500 mt-1">Add Angle</span>
                              <input 
                                type="file" 
                                multiple 
                                accept="image/*" 
                                onChange={(e) => handleImageUpload(e, true)} 
                                className="hidden" 
                              />
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Right Column: Form Fields */}
                      <div className="lg:col-span-8 space-y-6">

                        {/* Shop / Seller Assignment Section */}
                        <div className="bg-orange-50/70 border border-orange-200/80 rounded-3xl p-5 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Store className="w-5 h-5 text-orange-600 shrink-0" />
                              <div>
                                <span className="text-xs font-black uppercase tracking-wider text-orange-950">
                                  Shop (Seller) Assignment
                                </span>
                                <span className="text-rose-500 font-black ml-1">*</span>
                              </div>
                            </div>
                            {role === 'admin' ? (
                              <span className="text-[11px] font-bold text-orange-700 bg-white px-3 py-1 rounded-full border border-orange-200 shadow-xs self-start sm:self-auto">
                                Admin Mode: Select Shop
                              </span>
                            ) : (
                              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                                Linked to Your Account
                              </span>
                            )}
                          </div>

                          {role === 'admin' ? (
                            <div className="space-y-1.5">
                              <select 
                                value={formData.sellerId || (sellers[0]?.id || 'seller-official')} 
                                onChange={e => setFormData({...formData, sellerId: e.target.value})} 
                                className="w-full px-4 py-3 rounded-2xl border border-orange-300 bg-white text-zinc-900 font-bold focus:ring-2 focus:ring-orange-500 outline-none text-sm shadow-sm"
                              >
                                <option value="seller-official">Solemate Official (Main Brand Store)</option>
                                {sellers.map(s => (
                                  <option key={s.id} value={s.id}>
                                    🏪 {s.name} ({s.email}) — Status: {s.status}
                                  </option>
                                ))}
                              </select>
                              <p className="text-[11px] text-zinc-500 pl-1">
                                Choose which seller or shop owns this shoe. This resolves the seller error on product creation & editing.
                              </p>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-orange-100 shadow-sm">
                              <div>
                                <p className="font-bold text-sm text-zinc-900">{currentSeller?.name || 'Your Shop'}</p>
                                <p className="text-xs text-zinc-500">{currentSeller?.email || 'Seller Account'}</p>
                              </div>
                              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                                Active Storefront
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Basic Info Section */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Product Name</label>
                            <input 
                              type="text" 
                              required 
                              value={formData.name} 
                              onChange={e => setFormData({...formData, name: e.target.value})} 
                              className="w-full px-4 py-3 rounded-2xl border border-zinc-200 focus:ring-2 focus:ring-orange-500 outline-none" 
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Brand</label>
                            <input 
                              type="text" 
                              required 
                              value={formData.brand} 
                              onChange={e => setFormData({...formData, brand: e.target.value})} 
                              className="w-full px-4 py-3 rounded-2xl border border-zinc-200 focus:ring-2 focus:ring-orange-500 outline-none" 
                            />
                          </div>
                        </div>

                        {/* Pricing Section */}
                        <div className="bg-zinc-50 p-6 rounded-3xl border border-zinc-100">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1">
                              <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Sale Price (KES)</label>
                              <input 
                                type="number" 
                                required 
                                value={formData.price} 
                                onChange={e => setFormData({...formData, price: Number(e.target.value)})} 
                                className="w-full px-4 py-3 rounded-2xl border border-zinc-200 focus:ring-2 focus:ring-orange-500 outline-none font-bold" 
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Original Price (Optional)</label>
                              <input 
                                type="number" 
                                value={formData.originalPrice || 0} 
                                onChange={e => setFormData({...formData, originalPrice: Number(e.target.value)})} 
                                className="w-full px-4 py-3 rounded-2xl border border-zinc-200 focus:ring-2 focus:ring-orange-500 outline-none" 
                              />
                            </div>
                          </div>
                          {formData.originalPrice && formData.originalPrice > (formData.price || 0) && (
                            <p className="mt-3 text-sm font-bold text-emerald-600 flex items-center gap-2">
                              <TrendingUp className="w-4 h-4" />
                              Save {Math.round(((formData.originalPrice - (formData.price || 0)) / formData.originalPrice) * 100)}% off
                            </p>
                          )}
                        </div>

                        {/* Color Variants Manager */}
                        <div className="space-y-4">
                          <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Color Variants</label>
                          <div className="flex flex-wrap gap-3 mb-4">
                            {formData.colors?.map((c, idx) => (
                              <div key={idx} className="flex items-center gap-2 px-3 py-2 bg-white border border-zinc-200 rounded-xl shadow-sm group">
                                <div
                                  className={`w-4 h-4 rounded-full ${
                                    hasLightColorSwatch(c.name, c.hex)
                                      ? 'border border-zinc-300'
                                      : 'border border-black/10'
                                  }`}
                                  style={getColorSwatchStyle(c.name, c.hex)}
                                />
                                <span className="text-sm font-bold">{c.name}</span>
                                <button type="button" onClick={() => removeColorVariant(idx)} className="text-zinc-400 hover:text-red-500">
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                          <div className="flex items-center gap-3">
                            <input 
                              type="text" 
                              placeholder="Color name (e.g. Red or Black & White)"
                              value={newColor.name}
                              onChange={e => {
                                const val = e.target.value;
                                setNewColor(prev => ({
                                  name: val,
                                  hex: manualHexEdited ? prev.hex : getPrimaryHexForColorName(val, prev.hex),
                                }));
                              }}
                              className="flex-1 px-4 py-3 rounded-2xl border border-zinc-200 focus:ring-2 focus:ring-orange-500 outline-none"
                            />
                            <div
                              title="Swatch preview (multi-color names split automatically)"
                              className={`w-10 h-10 rounded-full shrink-0 shadow-inner ${
                                hasLightColorSwatch(newColor.name, manualHexEdited ? newColor.hex : undefined)
                                  ? 'border border-zinc-300'
                                  : 'border border-black/10'
                              }`}
                              style={getColorSwatchStyle(
                                newColor.name || 'White',
                                manualHexEdited ? newColor.hex : undefined
                              )}
                            />
                            <input 
                              type="color" 
                              value={newColor.hex}
                              onChange={e => {
                                setManualHexEdited(true);
                                setNewColor({ ...newColor, hex: e.target.value });
                              }}
                              title="Fine-tune swatch color"
                              className="w-12 h-12 p-1 rounded-2xl border border-zinc-200 cursor-pointer"
                            />
                            <button 
                              type="button"
                              onClick={addColorVariant}
                              className="px-6 py-3 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 cursor-pointer"
                            >
                              Add
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Category</label>
                            <select 
                              value={formData.category} 
                              onChange={e => setFormData({...formData, category: e.target.value})} 
                              className="w-full px-4 py-3 rounded-2xl border border-zinc-200 outline-none bg-white font-medium"
                            >
                              <option>Sneakers</option>
                              <option>Lifestyle</option>
                              <option>Running</option>
                              <option>Skate</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Gender</label>
                            <select 
                              value={formData.gender} 
                              onChange={e => setFormData({...formData, gender: e.target.value as any})} 
                              className="w-full px-4 py-3 rounded-2xl border border-zinc-200 outline-none bg-white font-medium"
                            >
                              <option>Men</option>
                              <option>Women</option>
                              <option>Unisex</option>
                              <option>Kids</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Primary Color</label>
                            <input 
                              type="text" 
                              required 
                              value={formData.color} 
                              onChange={e => setFormData({...formData, color: e.target.value})} 
                              className="w-full px-4 py-3 rounded-2xl border border-zinc-200 outline-none" 
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Description</label>
                          <textarea 
                            required 
                            rows={4} 
                            value={formData.description} 
                            onChange={e => setFormData({...formData, description: e.target.value})} 
                            className="w-full px-4 py-3 rounded-2xl border border-zinc-200 outline-none resize-none"
                          ></textarea>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                          <div className="flex items-center gap-3">
                            <input 
                              type="checkbox" 
                              id="inStock" 
                              checked={formData.inStock} 
                              onChange={e => setFormData({...formData, inStock: e.target.checked})} 
                              className="w-6 h-6 text-orange-500 rounded-lg border-zinc-300 cursor-pointer" 
                            />
                            <label htmlFor="inStock" className="font-bold text-zinc-900 cursor-pointer">Available in Stock</label>
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Current Stock Count</label>
                            <input 
                              type="number" 
                              min="0"
                              value={formData.stock || 0} 
                              onChange={e => setFormData({...formData, stock: Number(e.target.value)})} 
                              className="w-full px-4 py-3 rounded-2xl border border-zinc-200 outline-none font-bold" 
                              placeholder="0"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>

                  <div className="p-6 md:p-8 border-t border-zinc-100 bg-zinc-50/50 flex flex-col md:flex-row gap-4 justify-end">
                    <button 
                      type="button"
                      onClick={() => setIsAddingProduct(false)} 
                      className="px-8 py-3 rounded-2xl font-bold text-zinc-600 hover:bg-zinc-100 transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      form="product-form"
                      disabled={isUploadingImage}
                      className="px-12 py-3 bg-orange-500 text-white rounded-2xl font-black hover:bg-orange-600 transition-all shadow-lg shadow-orange-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {editingProduct ? 'Update Product' : 'Create Product'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!isAddingProduct && (
              <div className="bg-white rounded-[2rem] border border-zinc-100 shadow-sm overflow-hidden">
                {/* Batch Action Bar */}
                {selectedProductIds.size > 0 && (
                  <div className="p-4 bg-orange-50/90 border-b border-orange-200 flex flex-wrap items-center justify-between gap-3 animate-in fade-in duration-150">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-orange-950 bg-white border border-orange-200 px-3 py-1.5 rounded-xl shadow-2xs">
                        {selectedProductIds.size} shoe{selectedProductIds.size > 1 ? 's' : ''} selected
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedProductIds(new Set())}
                        className="text-xs font-bold text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
                      >
                        Clear Selection
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsQuickAlignerOpen(true)}
                        className="flex items-center gap-1.5 px-4 py-2 bg-white text-zinc-900 border border-zinc-200 hover:border-zinc-300 font-bold rounded-xl text-xs shadow-2xs transition-all active:scale-95 cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 text-orange-500" />
                        <span>Edit Selected in Quick Aligner</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (confirm(`Permanently delete all ${selectedProductIds.size} selected products from your store?`)) {
                            setIsBatchDeleting(true);
                            try {
                              const ids = Array.from(selectedProductIds);
                              await deleteProductsBatch(ids);
                              setSuccess(`Successfully deleted ${ids.length} products!`);
                              setSelectedProductIds(new Set());
                              setTimeout(() => setSuccess(null), 4000);
                            } catch (e: any) {
                              setError(e.message || 'Failed to delete selected products');
                            } finally {
                              setIsBatchDeleting(false);
                            }
                          }
                        }}
                        disabled={isBatchDeleting}
                        className="flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-sm transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                      >
                        <Trash className="w-3.5 h-3.5" />
                        <span>{isBatchDeleting ? 'Deleting...' : `Delete Selected (${selectedProductIds.size})`}</span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-zinc-50/50 border-b border-zinc-100">
                        <th className="p-6 w-12">
                          <input 
                            type="checkbox"
                            checked={selectedProductIds.size === products.length && products.length > 0}
                            onChange={() => {
                              if (selectedProductIds.size === products.length) {
                                setSelectedProductIds(new Set());
                              } else {
                                setSelectedProductIds(new Set(products.map(p => p.id)));
                              }
                            }}
                            className="w-4 h-4 rounded text-orange-600 focus:ring-orange-500 border-zinc-300 cursor-pointer"
                            title="Select / Deselect All"
                          />
                        </th>
                        <th className="p-6 font-bold text-zinc-500 text-xs uppercase tracking-wider">Product</th>
                        <th className="p-6 font-bold text-zinc-500 text-xs uppercase tracking-wider">Price</th>
                        <th className="p-6 font-bold text-zinc-500 text-xs uppercase tracking-wider">Stock</th>
                        <th className="p-6 font-bold text-zinc-500 text-xs uppercase tracking-wider">Category</th>
                        <th className="p-6 font-bold text-zinc-500 text-xs uppercase tracking-wider">Status</th>
                        <th className="p-6 font-bold text-zinc-500 text-xs uppercase tracking-wider text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-20 text-center">
                            <div className="flex flex-col items-center gap-4">
                              <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center text-zinc-300">
                                <Package className="w-10 h-10" />
                              </div>
                              <div>
                                <p className="text-zinc-900 font-bold">No products found</p>
                                <p className="text-zinc-500 text-sm">Start by adding your first product to the store.</p>
                              </div>
                              <button
                                onClick={() => setIsAddingProduct(true)}
                                className="mt-2 text-orange-500 font-bold hover:underline"
                              >
                                Add your first product
                              </button>
                            </div>
                          </td>
                        </tr>
                      ) : products.map(p => (
                        <tr key={p.id} className="border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors group">
                          <td className="p-6 w-12">
                            <input 
                              type="checkbox"
                              checked={selectedProductIds.has(p.id)}
                              onChange={() => {
                                setSelectedProductIds(prev => {
                                  const next = new Set(prev);
                                  if (next.has(p.id)) next.delete(p.id);
                                  else next.add(p.id);
                                  return next;
                                });
                              }}
                              className="w-4 h-4 rounded text-orange-600 focus:ring-orange-500 border-zinc-300 cursor-pointer"
                            />
                          </td>
                          <td className="p-6 flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl overflow-hidden border border-zinc-100 bg-zinc-50 flex-shrink-0">
                              <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                            </div>
                            <div>
                              <p className="font-black text-zinc-900">{p.name}</p>
                              <p className="text-xs font-bold text-zinc-400 uppercase tracking-tight">{p.brand}</p>
                            </div>
                          </td>
                          <td className="p-6">
                            <p className="font-black text-zinc-900">{formatPrice(p.price)}</p>
                          </td>
                          <td className="p-6">
                            <div className="flex items-center gap-2">
                               <span className={`font-black ${p.stock && p.stock < 5 ? 'text-rose-500' : 'text-zinc-900'}`}>
                                 {p.stock || 0}
                               </span>
                               {p.stock && p.stock < 5 && (
                                 <span className="text-[10px] font-black bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded uppercase">Low</span>
                               )}
                            </div>
                          </td>
                          <td className="p-6">
                            <span className="px-3 py-1 bg-zinc-100 text-zinc-600 rounded-lg text-xs font-bold uppercase tracking-wider">
                              {p.category}
                            </span>
                          </td>
                          <td className="p-6">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${p.inStock ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${p.inStock ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                              {p.inStock ? 'In Stock' : 'Out of Stock'}
                            </span>
                          </td>
                          <td className="p-6 text-right">
                            <div className="flex justify-end items-center gap-2">
                              {role === 'admin' && (() => {
                                const currentPinned = sanitizeFeaturedIds(allProducts, siteSettings?.featuredProductIds);
                                const pinPos = currentPinned.indexOf(p.id);
                                const isFirst = pinPos === 0;
                                return (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const nextIds = isFirst
                                        ? removeFeaturedProduct(currentPinned, p.id)
                                        : pinProductFirst(currentPinned, p.id);
                                      await updateSiteSettings({ featuredProductIds: nextIds });
                                      setSuccess(
                                        isFirst
                                          ? `Unpinned "${p.name}" from #1 landing slot`
                                          : `Pinned "${p.name}" to appear first (#1) on landing page`
                                      );
                                      setTimeout(() => setSuccess(null), 3000);
                                    }}
                                    className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                      isFirst
                                        ? 'bg-orange-500 text-white shadow-xs'
                                        : pinPos > 0
                                        ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                                        : 'text-zinc-400 hover:text-orange-600 hover:bg-orange-50'
                                    }`}
                                    title={
                                      isFirst
                                        ? 'Currently #1 on landing page (click to unpin)'
                                        : pinPos > 0
                                        ? `Currently #${pinPos + 1} on landing page (click to move to #1)`
                                        : 'Show first (#1) on landing page'
                                    }
                                  >
                                    <Star className={`w-4 h-4 ${pinPos !== -1 ? 'fill-current' : ''}`} />
                                    {pinPos !== -1 && <span className="tabular-nums">#{pinPos + 1}</span>}
                                  </button>
                                );
                              })()}
                              <button 
                                onClick={() => openEdit(p)} 
                                className="p-3 text-zinc-400 hover:text-orange-500 hover:bg-orange-50 rounded-xl transition-all"
                                title="Edit Product"
                              >
                                <Edit className="w-5 h-5"/>
                              </button>
                              <button 
                                onClick={() => setProductToDelete(p.id)} 
                                className="p-3 text-zinc-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                                title="Delete Product"
                              >
                                <Trash className="w-5 h-5"/>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold text-zinc-900">Inventory Management</h1>
              <div className="flex items-center gap-3 text-sm text-zinc-500">
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 text-rose-600 rounded-xl font-bold border border-rose-100">
                  <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                  Low Stock (&lt;5)
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 text-zinc-600 rounded-xl font-bold border border-zinc-200">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  Healthy Stock
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-zinc-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-zinc-50/50 border-b border-zinc-100">
                      <th className="p-6 font-bold text-zinc-500 text-xs uppercase tracking-wider">Product Info</th>
                      <th className="p-6 font-bold text-zinc-500 text-xs uppercase tracking-wider">Category</th>
                      <th className="p-6 font-bold text-zinc-500 text-xs uppercase tracking-wider w-40">Stock Level</th>
                      <th className="p-6 font-bold text-zinc-500 text-xs uppercase tracking-wider">Inventory Status</th>
                      <th className="p-6 font-bold text-zinc-500 text-xs uppercase tracking-wider text-right">Quick Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id} className="border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors group">
                        <td className="p-6 flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-zinc-100 flex-shrink-0">
                            <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <p className="font-bold text-zinc-900">{p.name}</p>
                            <p className="text-xs text-zinc-400">{p.brand}</p>
                          </div>
                        </td>
                        <td className="p-6">
                          <span className="text-sm text-zinc-600">{p.category}</span>
                        </td>
                        <td className="p-6">
                           <div className="flex items-center gap-2 group/input">
                              <input 
                                type="number" 
                                min="0"
                                value={p.stock || 0}
                                onChange={async (e) => {
                                  const newStock = Number(e.target.value);
                                  await updateProduct(p.id, { ...p, stock: newStock, inStock: newStock > 0 });
                                }}
                                className={`w-20 px-3 py-2 rounded-xl border transition-all font-bold outline-none ${p.stock && p.stock < 5 ? 'border-rose-200 bg-rose-50 text-rose-700 focus:ring-2 focus:ring-rose-500' : 'border-zinc-200 bg-white text-zinc-900 focus:ring-2 focus:ring-orange-500'}`}
                              />
                           </div>
                        </td>
                        <td className="p-6">
                          {p.stock && p.stock === 0 ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-900 text-white rounded-full text-[10px] font-black uppercase tracking-wider">
                              Out of Stock
                            </span>
                          ) : p.stock && p.stock < 5 ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-100 text-rose-700 rounded-full text-[10px] font-black uppercase tracking-wider">
                              Critical Low
                            </span>
                          ) : p.stock && p.stock < 15 ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-[10px] font-black uppercase tracking-wider">
                              Moderate
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-black uppercase tracking-wider">
                              Well Stocked
                            </span>
                          )}
                        </td>
                        <td className="p-6 text-right">
                           <div className="flex justify-end gap-2">
                             <button 
                               onClick={async () => {
                                 const currentStock = p.stock || 0;
                                 await updateProduct(p.id, { ...p, stock: currentStock + 10, inStock: true });
                               }}
                               className="px-3 py-2 bg-zinc-100 text-zinc-900 rounded-xl text-xs font-bold hover:bg-zinc-900 hover:text-white transition-all active:scale-95"
                             >
                               +10 Restock
                             </button>
                             <button
                               onClick={() => openEdit(p)}
                               className="p-2 text-zinc-400 hover:text-zinc-900 transition-colors"
                             >
                               <Edit className="w-5 h-5" />
                             </button>
                           </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            <OrdersTab
              orders={orders}
              updateOrderStatus={updateOrderStatus}
              onViewOrder={(order) => setViewingOrder(order)}
              onPreviewInvoice={(order) => handlePreviewInvoice(order)}
              onDownloadPdf={(order) => downloadOrderPdf(order, siteSettings || undefined)}
              onPrintAllInvoices={handlePrintAllInvoices}
              role={role}
            />

            {/* Order Details Modal */}
            {viewingOrder && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                  <div className="p-6 border-b border-zinc-100 flex justify-between items-center sticky top-0 bg-white">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <h2 className="text-lg sm:text-xl font-bold text-zinc-900">Order #{viewingOrder.id.slice(-8).toUpperCase()}</h2>
                      <button 
                        onClick={() => downloadOrderPdf(viewingOrder, siteSettings || undefined)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 text-white rounded-lg text-xs font-bold hover:bg-zinc-800 transition-colors shadow-sm"
                        title="Download PDF Invoice"
                      >
                        <FileText className="w-3.5 h-3.5 text-orange-400" />
                        <span>PDF</span>
                      </button>
                      <button 
                        onClick={() => handlePrintInvoice(viewingOrder)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500 text-white rounded-lg text-xs font-bold hover:bg-orange-600 transition-colors shadow-sm"
                        title="Print or Save PDF"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print</span>
                      </button>
                      <button 
                        onClick={() => handlePreviewInvoice(viewingOrder)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 text-zinc-700 rounded-lg text-xs font-bold hover:bg-zinc-200 transition-colors"
                        title="Preview Invoice"
                      >
                        <span>Preview</span>
                      </button>
                    </div>
                    <button onClick={() => setViewingOrder(null)} className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider mb-3">Customer Details</h3>
                        <div className="space-y-1 text-sm text-zinc-600">
                          <p><span className="font-medium text-zinc-900">Name:</span> {viewingOrder?.customerInfo?.firstName ?? ''} {viewingOrder?.customerInfo?.lastName ?? ''}</p>
                          <p><span className="font-medium text-zinc-900">Email:</span> {viewingOrder?.customerInfo?.email ?? ''}</p>
                          <p><span className="font-medium text-zinc-900">Phone:</span> {viewingOrder?.customerInfo?.phone ?? ''}</p>
                        </div>
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider mb-3">Delivery Address</h3>
                        <div className="space-y-1 text-sm text-zinc-600">
                          <p>{viewingOrder?.customerInfo?.location ?? ''}</p>
                          <p>{viewingOrder?.customerInfo?.city ?? ''}</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider mb-3">Order Items</h3>
                      <div className="space-y-4">
                        {viewingOrder.items.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-4 p-4 bg-zinc-50 rounded-xl">
                            <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg" />
                            <div className="flex-1">
                              <h4 className="font-bold text-zinc-900">{item.name}</h4>
                              <p className="text-sm text-zinc-500">Size: {item.selectedSize} | Qty: {item.quantity}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-zinc-900">{formatPrice(item.price * item.quantity)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-zinc-100 pt-4 space-y-2">
                      <div className="flex justify-between items-center text-sm text-zinc-500">
                        <span>Subtotal</span>
                        <span>{formatPrice(viewingOrder.total - (viewingOrder.deliveryFee || 0))}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm text-zinc-500">
                        <span>Delivery Fee</span>
                        <span>{viewingOrder.deliveryFee === 0 ? 'Free' : formatPrice(viewingOrder.deliveryFee || 0)}</span>
                      </div>
                      <div className="border-t border-zinc-100 pt-2 flex justify-between items-center">
                        <span className="font-bold text-zinc-900">Total Amount</span>
                        <span className="text-xl font-black text-orange-500">{formatPrice(viewingOrder.total)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'sellers' && role === 'admin' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold text-zinc-900">Sellers</h1>
              <button
                onClick={() => { setEditingSeller(null); setSellerFormData({ name: '', email: '', status: 'Active' }); setIsAddingSeller(true); }}
                className="flex items-center gap-2 bg-zinc-900 text-white px-4 py-2 rounded-xl hover:bg-zinc-800 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Seller
              </button>
            </div>

            {isAddingSeller ? (
              <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-zinc-900">{editingSeller ? 'Edit Seller' : 'Add New Seller'}</h2>
                  <button onClick={() => setIsAddingSeller(false)} className="p-2 hover:bg-zinc-100 rounded-full"><X className="w-5 h-5"/></button>
                </div>
                <form onSubmit={handleSaveSeller} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-1">Name</label>
                      <input type="text" required value={sellerFormData.name} onChange={e => setSellerFormData({...sellerFormData, name: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-orange-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-1">Email</label>
                      <input type="email" required value={sellerFormData.email} onChange={e => setSellerFormData({...sellerFormData, email: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-orange-500 outline-none" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-zinc-700 mb-1">Status</label>
                      <select value={sellerFormData.status} onChange={e => setSellerFormData({...sellerFormData, status: e.target.value as any})} className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-orange-500 outline-none">
                        <option value="Active">Active</option>
                        <option value="Suspended">Suspended</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="px-6 py-2 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 transition-colors">
                    {editingSeller ? 'Update Seller' : 'Save Seller'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-zinc-50 border-b border-zinc-200">
                        <th className="p-4 font-bold text-zinc-600 text-sm">Seller Name</th>
                        <th className="p-4 font-bold text-zinc-600 text-sm">Email</th>
                        <th className="p-4 font-bold text-zinc-600 text-sm">Joined Date</th>
                        <th className="p-4 font-bold text-zinc-600 text-sm">Status</th>
                        <th className="p-4 font-bold text-zinc-600 text-sm text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sellers.map(s => (
                        <tr key={s.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                          <td className="p-4 font-bold text-zinc-900 text-sm">{s.name}</td>
                          <td className="p-4 text-zinc-600 text-sm">{s.email}</td>
                          <td className="p-4 text-zinc-600 text-sm">{s.joinedDate}</td>
                          <td className="p-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                              s.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {s.status}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-2">
                              <button 
                                onClick={() => {
                                  setSelectedSellerForReport(s.id);
                                  setActiveTab('sales-reports');
                                }} 
                                title="Generate Sales Report for this Seller" 
                                className="p-2 text-zinc-400 hover:text-orange-500 transition-colors"
                              >
                                <FileSpreadsheet className="w-4 h-4" />
                              </button>
                              <button onClick={() => copySellerLink(s.id)} title="Copy Secure Link" className="p-2 text-zinc-400 hover:text-orange-500 transition-colors">
                                {copiedId === s.id ? <Check className="w-4 h-4 text-green-500" /> : <LinkIcon className="w-4 h-4" />}
                              </button>
                              <button onClick={() => openEditSeller(s)} title="Edit Seller" className="p-2 text-zinc-400 hover:text-orange-500 transition-colors">
                                <Edit className="w-4 h-4" />
                              </button>
                              <button onClick={() => deleteSeller(s.id)} title="Delete Seller" className="p-2 text-zinc-400 hover:text-red-500 transition-colors">
                                <Trash className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'sales-reports' && (
          <SalesReportsTab 
            initialSellerId={role === 'seller' ? currentSellerId || 'all' : selectedSellerForReport}
            onClearSellerFilter={() => setSelectedSellerForReport('all')}
            role={role}
          />
        )}
        {activeTab === 'contact-details' && role === 'admin' && <ContactSettingsTab />}
        {activeTab === 'site-settings' && role === 'admin' && <SiteSettingsTab />}
        {activeTab === 'google-sheets' && role === 'admin' && <GoogleSheetsTab />}
        {activeTab === 'coupons' && role === 'admin' && <CouponsTab />}
        {activeTab === 'theme-settings' && role === 'admin' && <ThemeSettingsTab />}
        {activeTab === 'feature-toggles' && role === 'admin' && <FeatureTogglesTab />}
        {activeTab === 'content' && role === 'admin' && <ContentTab />}
        {activeTab === 'promo-campaigns' && role === 'admin' && <PromoCampaignsTab />}
        {activeTab === 'packaging' && role === 'admin' && <PackagingStudioTab />}
        {activeTab === 'announcements' && role === 'admin' && <MarketingTab />}
        {activeTab === 'messages' && role === 'admin' && <MessagesTab />}
        {activeTab === 'homepage-builder' && role === 'admin' && <HomepageBuilderTab />}
        {activeTab === 'landing-order' && role === 'admin' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-black text-zinc-900 tracking-tight">Landing Shoe Order</h1>
              <p className="text-sm text-zinc-500 font-medium mt-1">
                Pin and reorder which footwear appears first when shoppers visit the homepage.
              </p>
            </div>
            <LandingShoeOrderPanel />
          </div>
        )}
        {activeTab === 'logs' && role === 'admin' && <LogsTab />}

        {invoiceModalOrder && (
          <InvoiceModal
            order={invoiceModalOrder}
            siteSettings={siteSettings}
            onClose={() => setInvoiceModalOrder(null)}
          />
        )}

        {isManualAssignerOpen && (
          <ManualProductAssignerModal
            isOpen={isManualAssignerOpen}
            onClose={() => setIsManualAssignerOpen(false)}
            onSuccess={(count) => {
              setSuccess(`Successfully added ${count} footwear products to your store!`);
              setTimeout(() => setSuccess(null), 5000);
            }}
          />
        )}

        {isMassImportOpen && (
          <MassProductImportModal
            isOpen={isMassImportOpen}
            onClose={() => {
              setIsMassImportOpen(false);
              setReviewBatchJob(null);
            }}
            sellers={sellers}
            reviewJob={reviewBatchJob}
            onSuccess={(count) => {
              setSuccess(`Successfully imported ${count} products to the catalog!`);
              setReviewBatchJob(null);
              setTimeout(() => setSuccess(null), 5000);
            }}
          />
        )}

        {isQuickAlignerOpen && (
          <QuickCatalogAlignerModal
            isOpen={isQuickAlignerOpen}
            onClose={() => setIsQuickAlignerOpen(false)}
            products={products}
            onSuccess={(msg) => {
              setSuccess(msg);
              setTimeout(() => setSuccess(null), 5000);
            }}
          />
        )}

        {editAiReview && (
          <GroundedAiReviewModal
            isOpen={!!editAiReview}
            onClose={() => setEditAiReview(null)}
            image={editAiReview.image}
            currentProduct={{
              id: editingProduct?.id || 'new',
              name: formData.name || 'Unnamed Shoe',
              brand: formData.brand || 'Solemate',
              category: formData.category || 'Sneakers',
              price: formData.price || 0
            }}
            detected={editAiReview.detected}
            onAccept={handleAcceptEditAiMatch}
          />
        )}
      </div>
    </div>
  );
}
