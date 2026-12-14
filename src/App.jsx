import { lazy, Suspense, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import Loader from './components/Loader.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import FloatingContact from './components/FloatingContact.jsx';
import MobileBookingBar from './components/MobileBookingBar.jsx';
import BookingAssistant from './components/BookingAssistant.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import SmoothScroll from './components/SmoothScroll.jsx';
import Home from './pages/Home.jsx';

// Inner pages load on demand (code-split)
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'));
const RoomsPage = lazy(() => import('./pages/RoomsPage.jsx'));
const RoomDetailPage = lazy(() => import('./pages/RoomDetailPage.jsx'));
const AmenitiesPage = lazy(() => import('./pages/AmenitiesPage.jsx'));
const ExperiencesPage = lazy(() => import('./pages/ExperiencesPage.jsx'));
const GalleryPage = lazy(() => import('./pages/GalleryPage.jsx'));
const AttractionsPage = lazy(() => import('./pages/AttractionsPage.jsx'));
const MenuPage = lazy(() => import('./pages/MenuPage.jsx'));
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));

/** Curtain that sweeps over the screen between pages. */
function PageTransition({ children }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
      <motion.div
        className="pointer-events-none fixed inset-0 z-[90] bg-forest-950"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        style={{ originY: 0 }}
        aria-hidden="true"
      />
      {children}
    </motion.div>
  );
}

const PageFallback = () => (
  <div className="flex h-screen items-center justify-center bg-forest-950">
    <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-gold" />
  </div>
);

export default function App() {
  const location = useLocation();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => setLoading(false), reduce ? 300 : 1800);
    return () => clearTimeout(t);
  }, []);

  // Firebase Analytics, loaded once the browser is idle
  useEffect(() => {
    const start = () => import('./lib/analytics.js').then((m) => m.startAnalytics()).catch(() => {});
    const id = 'requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 4000 }) : setTimeout(start, 3000);
    return () => ('cancelIdleCallback' in window ? cancelIdleCallback(id) : clearTimeout(id));
  }, []);

  // The admin dashboard is a separate screen without the website's header and footer
  if (location.pathname.startsWith('/admin')) {
    return <Suspense fallback={<PageFallback />}><AdminPage /></Suspense>;
  }

  return (
    <SmoothScroll>
      <AnimatePresence>{loading && <Loader key="loader" />}</AnimatePresence>
      <Navbar />
      <AnimatePresence mode="wait">
        <Suspense fallback={<PageFallback />} key={location.pathname}>
          <PageTransition>
            <main>
              <Routes location={location}>
                <Route path="/" element={<Home ready={!loading} />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/rooms" element={<RoomsPage />} />
                <Route path="/rooms/:id" element={<RoomDetailPage />} />
                <Route path="/amenities" element={<AmenitiesPage />} />
                <Route path="/experiences" element={<ExperiencesPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/attractions" element={<AttractionsPage />} />
                <Route path="/menu" element={<MenuPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
          </PageTransition>
        </Suspense>
      </AnimatePresence>
      <ScrollToTop />
      <FloatingContact />
      <MobileBookingBar />
      <BookingAssistant />
    </SmoothScroll>
  );
}
