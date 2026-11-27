import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { StoreProvider } from './context/StoreContext';
import { NotificationProvider } from './context/NotificationContext';
import { ThemeAndSettingsManager } from './components/ThemeAndSettingsManager';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import BackToTop from './components/BackToTop';
import ScrollToTop from './components/ScrollToTop';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MaintenanceGuard } from './components/MaintenanceGuard';
import { StorefrontAnnouncements } from './components/StorefrontAnnouncements';

// Lazy load pages for better performance
const Home = lazy(() => import('./pages/Home').then(m => ({ default: m.Home })));
const Shop = lazy(() => import('./pages/Shop').then(m => ({ default: m.Shop })));
const ProductDetail = lazy(() => import('./pages/ProductDetail').then(m => ({ default: m.ProductDetail })));
const Checkout = lazy(() => import('./pages/Checkout').then(m => ({ default: m.Checkout })));
const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const PackagingStudio = lazy(() => import('./pages/PackagingStudio').then(m => ({ default: m.PackagingStudio })));
const MyOrders = lazy(() => import('./pages/MyOrders').then(m => ({ default: m.MyOrders })));
const Profile = lazy(() => import('./pages/Profile').then(m => ({ default: m.Profile })));
const StressTest = lazy(() => import('./pages/StressTest').then(m => ({ default: m.StressTest })));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy').then(m => ({ default: m.PrivacyPolicy })));
const TermsOfService = lazy(() => import('./pages/TermsOfService').then(m => ({ default: m.TermsOfService })));
const DeliveryReturns = lazy(() => import('./pages/DeliveryReturns').then(m => ({ default: m.DeliveryReturns })));
const SizeGuide = lazy(() => import('./pages/SizeGuide').then(m => ({ default: m.SizeGuide })));
const Faq = lazy(() => import('./pages/Faq').then(m => ({ default: m.Faq })));

import { SEO } from './components/SEO';
import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center bg-zinc-50 px-4 text-center py-20">
      <SEO title="Page Not Found" noindex />
      <p className="text-xs font-bold uppercase tracking-widest text-orange-500 mb-3">404</p>
      <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 mb-3">Page Not Found</h1>
      <p className="text-zinc-600 max-w-md mb-8">
        The page you requested could not be found. Browse our latest footwear drops or return to the homepage.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/shop" className="px-6 py-3 bg-zinc-900 text-white rounded-xl font-bold text-sm hover:bg-orange-500 transition-colors">
          Shop Footwear
        </Link>
        <Link to="/" className="px-6 py-3 bg-white border border-zinc-200 text-zinc-800 rounded-xl font-bold text-sm hover:bg-zinc-100 transition-colors">
          Go Home
        </Link>
      </div>
    </div>
  );
}

// Loading component
const PageLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div className="w-12 h-12 border-4 border-zinc-200 border-t-orange-500 rounded-full animate-spin" />
  </div>
);

function AppLayout() {
  const location = useLocation();
  const isStandaloneStudio = location.pathname === '/admin/packaging';

  if (isStandaloneStudio) {
    return (
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/admin/packaging" element={<PackagingStudio />} />
        </Routes>
      </Suspense>
    );
  }

  const isDashboardRoute = location.pathname.startsWith('/admin') || location.pathname.startsWith('/seller');

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 selection:bg-orange-500/30">
      <Navbar />
      <CartDrawer />
      {!isDashboardRoute && <StorefrontAnnouncements />}
      <main>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/shop/:collectionSlug" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/admin" element={<Dashboard role="admin" />} />
            <Route path="/seller/:sellerId" element={<Dashboard role="seller" />} />
            <Route path="/my-orders" element={<MyOrders />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/stress-test" element={<StressTest />} />
            <Route path="/delivery-returns" element={<DeliveryReturns />} />
            <Route path="/size-guide" element={<SizeGuide />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms-of-service" element={<TermsOfService />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
      <BackToTop />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <NotificationProvider>
          <ThemeAndSettingsManager>
            <CartProvider>
              <Router>
                <ScrollToTop />
                <AuthModal />
                <MaintenanceGuard>
                  <AppLayout />
                </MaintenanceGuard>
              </Router>
            </CartProvider>
          </ThemeAndSettingsManager>
        </NotificationProvider>
      </StoreProvider>
    </ErrorBoundary>
  );
}
