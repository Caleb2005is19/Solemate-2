export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  phone?: string;
  secondaryPhone?: string;
  location?: string;
  city?: string;
  deliveryNotes?: string;
  preferredShoeSize?: string;
  genderPreference?: 'Men' | 'Women' | 'Unisex';
  role?: 'admin' | 'seller' | 'client';
}

export interface Seller {
  id: string;
  name: string;
  email: string;
  phone?: string;
  whatsappNumber?: string;
  status: 'Active' | 'Suspended';
  joinedDate: string;
}

export interface ProductColor {
  name: string;
  hex?: string;
  images: string[];
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  image: string;
  images?: string[];
  category: string;
  gender: 'Men' | 'Women' | 'Unisex' | 'Kids';
  color: string;
  colors?: ProductColor[];
  description: string;
  isNew?: boolean;
  inStock: boolean;
  stock?: number;
  sellerId?: string;
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize: number;
  selectedColor?: string;
}

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface Order {
  id: string;
  userId?: string;
  sellerIds?: string[];
  customerInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    location: string;
    city: string;
  };
  items: CartItem[];
  subtotal?: number;
  discount?: number;
  couponCode?: string | null;
  vatAmount?: number;
  total: number;
  deliveryFee: number;
  status: OrderStatus;
  date: string;
  paymentMethod: string;
  mpesaReceipt?: string;
  paymentStatus?: 'Paid' | 'Failed' | 'Pending';
  paymentError?: string;
  verificationMethod?: 'Automatic' | 'Manual';
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface SiteSettings {
  businessName: string;
  logo: string;
  favicon: string;
  contactEmail: string;
  phoneNumbers: string[];
  alternatePhone?: string;
  whatsappNumber: string;
  location: string;
  googleMapsEmbed: string;
  socialMedia: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
    tiktok?: string;
  };
  footerText: string;
  seo: {
    title: string;
    description: string;
  };
  currency: string;
  deliveryFee: number;
  taxPercentage: number;
  openingHours: string;
  sheetsSpreadsheetId?: string;
  sheetsSpreadsheetUrl?: string;
  // Cloudinary credentials override
  cloudinaryCloudName?: string;
  cloudinaryUploadPreset?: string;
  // Gemini AI credentials override (for production domains like solemate.co.ke)
  geminiApiKey?: string;
  // WhatsApp Notification Settings
  adminWhatsAppNumber?: string;
  whatsappOrderAlerts?: boolean;
  whatsappStockAlerts?: boolean;
  whatsappNewProductAlerts?: boolean;
  // Landing page prioritized footwear IDs (in display order)
  featuredProductIds?: string[];
}

export interface ThemeSettings {
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  borderRadius: string;
  darkMode: boolean;
  buttonStyle: 'pill' | 'rounded' | 'sharp';
}

export interface FeatureToggles {
  enableReviews: boolean;
  enableCoupons: boolean;
  enableWishlist: boolean;
  enablePickupStation: boolean;
  enableGuestCheckout: boolean;
  maintenanceMode: boolean;
  maintenanceTitle?: string;
  maintenanceMessage?: string;
  maintenanceEstimatedEnd?: string;
}

export interface ContentBlock {
  id: string;
  slug: string;
  title: string;
  content: string;
  lastUpdated: string;
}

export interface Announcement {
  id: string;
  type: 'banner' | 'popup' | 'notice';
  title: string;
  message: string;
  link?: string;
  active: boolean;
  startDate?: string;
  endDate?: string;
  mobileOnly?: boolean;
  desktopOnly?: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: string;
}

export interface HomepageSection {
  id: string;
  type: 'hero' | 'featured_products' | 'categories' | 'banner' | 'newsletter' | 'dynamic_products' | 'trust_badges';
  title?: string;
  subtitle?: string;
  content?: string;
  image?: string;
  link?: string;
  order: number;
  active: boolean;
  config?: {
    limit?: number;
    category?: string;
    backgroundColor?: string;
    textColor?: string;
    fullWidth?: boolean;
    buttonText?: string;
    items?: { icon?: string; title: string; description: string }[];
  };
}

export interface AppNotification {
  id: string;
  recipient: 'all' | 'admin' | 'customer';
  userId?: string;
  title: string;
  message: string;
  type: 'order' | 'payment' | 'inventory' | 'settings' | 'general';
  timestamp: string;
  read: boolean;
  link?: string;
  metadata?: Record<string, any>;
}

export interface PromoCampaign {
  id: string;
  title: string;
  subtitle: string;
  badgeText?: string;
  placement: 'all' | 'homepage-grid' | 'shop-grid' | 'top-banner';
  couponCode?: string;
  discountPercentage?: number;
  image?: string;
  link?: string;
  ctaText?: string;
  startDate?: string;
  endDate?: string;
  active: boolean;
  countdown: boolean;
  theme?: 'dark' | 'orange' | 'clean';
  utmSource?: string;
  stats?: {
    views?: number;
    clicks?: number;
  };
  createdAt?: string;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  epochMs: number;
  level: 'info' | 'warn' | 'error';
  category: 'cloudinary' | 'firebase' | 'intasend' | 'server' | 'auth' | 'ui' | 'system';
  source: 'server' | 'client';
  message: string;
  metadata?: any;
}

export interface CatalogBatchJobLog {
  timestamp: string;
  message: string;
  type?: 'info' | 'gemini' | 'success' | 'warn';
}

export interface CatalogBatchJob {
  id: string;
  sellerId: string;
  sellerName?: string;
  status: 'uploading' | 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled';
  totalPhotos: number;
  uploadedPhotos: number;
  processedPhotos: number;
  progressPercent: number;
  statusMessage: string;
  estimatedSecondsRemaining?: number;
  logs?: CatalogBatchJobLog[];
  photos: {
    id: string;
    url: string;
    base64?: string;
    mimeType?: string;
    fileName?: string;
  }[];
  products: Product[];
  productsCount?: number;
  error?: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

