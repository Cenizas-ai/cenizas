import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ZenWidget from '../components/ZenWidget';
import CookieConsent from '../components/CookieConsent';
import { startPresence, trackView } from '../services/analytics';
import { PageLoader } from '../components/ui';
import { ScrollProgress, useSmoothScroll, useSpotlight } from '../components/motion';

export default function PublicLayout() {
  const { pathname, hash } = useLocation();
  const reduce = useReducedMotion();
  useSmoothScroll();
  useSpotlight();
  useEffect(() => startPresence(), []);
  useEffect(() => { trackView(pathname); }, [pathname]);
  useEffect(() => {
    const lenis = window.__lenis;
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { if (lenis) lenis.scrollTo(el, { offset: -96 }); else el.scrollIntoView({ behavior: 'smooth' }); }
      return;
    }
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded-full bg-brand px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <ScrollProgress />
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.main
          id="main"
          key={pathname}
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="min-h-screen"
        >
          <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
        </motion.main>
      </AnimatePresence>
      <Footer />
      <ZenWidget />
      <CookieConsent />
    </>
  );
}
