'use client';

import { useEffect } from 'react';
import Header from '@/components/n10k/Header';
import HeroSection from '@/components/n10k/HeroSection';
import FeaturedProducts from '@/components/n10k/FeaturedProducts';
import ProductGrid from '@/components/n10k/ProductGrid';
import ProductDetail from '@/components/n10k/ProductDetail';
import CartSidebar from '@/components/n10k/CartSidebar';
import WishlistSidebar from '@/components/n10k/WishlistSidebar';
import AboutSection from '@/components/n10k/AboutSection';
import TestimonialsSection from '@/components/n10k/TestimonialsSection';
import StatsSection from '@/components/n10k/StatsSection';
import RecentlyViewedSection from '@/components/n10k/RecentlyViewedSection';
import NewsletterSection from '@/components/n10k/NewsletterSection';
import Footer from '@/components/n10k/Footer';
import InteractiveBackground from '@/components/n10k/InteractiveBackground';
import FloatingNavBar from '@/components/n10k/FloatingNavBar';
import AuthModal from '@/components/n10k/AuthModal';
import BackToTop from '@/components/n10k/BackToTop';
import ScrollProgress from '@/components/n10k/ScrollProgress';
import CookieConsent from '@/components/n10k/CookieConsent';
import SearchModal from '@/components/n10k/SearchModal';
import ProductCompare from '@/components/n10k/ProductCompare';
import WhatsAppButton from '@/components/n10k/WhatsAppButton';
import InstallBanner from '@/components/n10k/InstallBanner';
import SocialProofToast from '@/components/n10k/SocialProofToast';
import WishlistSection from '@/components/n10k/WishlistSection';
import OnboardingTour from '@/components/n10k/OnboardingTour';
import { Marquee } from '@/components/n10k/TextAnimations';
import dynamic from 'next/dynamic';

// Lazy-load Plasma WebGL component — requires client-side only
const Plasma = dynamic(() => import('@/components/n10k/Plasma'), {
  ssr: false,
  loading: () => null,
});
import { useAuthStore } from '@/lib/auth-store';

export default function Home() {
  const checkSession = useAuthStore((state) => state.checkSession);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      {/* Accessibility: Skip Link */}
      <a href="#main-content" className="skip-link">Saltar al contenido principal</a>

      {/* Scroll Progress Indicator */}
      <ScrollProgress />

      {/* Interactive blur background - behind everything */}
      <InteractiveBackground />

      {/* Content layer - above the background */}
      <div className="relative z-10 flex flex-col min-h-screen pb-20">
        <Header />
        {/* Wishlist horizontal section — below header */}
        <WishlistSection />
        <main id="main-content" className="flex-1">
          <HeroSection />

          {/* Marquee 1: Between Hero and Collection - RED banner */}
          <section className="py-1.5 sm:py-7 bg-[#E30613] relative overflow-hidden">
            <div
              className="absolute inset-0 opacity-[0.04] pointer-events-none"
              style={{
                backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 20px, rgba(0,0,0,0.15) 20px, rgba(0,0,0,0.15) 21px)`,
              }}
            />
            <Marquee
              texts={['N10K', 'CABALLERO', 'LIMITLESS']}
              speed={80}
              separator="✦"
            />
          </section>

          {/* Featured Products Banner */}
          <FeaturedProducts />

          <ProductGrid />

          {/* Recently Viewed Products */}
          <RecentlyViewedSection />

          {/* Marquee 2: Between New Arrivals and About - themed banner */}
          <section className="py-1.5 sm:py-7 bg-background border-y border-border relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-[#E30613]/5 via-transparent to-[#E30613]/5 pointer-events-none" />
            <Marquee
              texts={['N10K', 'ROPA MASCULINA', 'STYLE']}
              speed={70}
              reverse
              separator="◆"
            />
          </section>

          {/* Stats Counter Section */}
          <StatsSection />

          {/* Testimonials Section */}
          <TestimonialsSection />

          {/* Red glow container — extends Plasma across About + Newsletter */}
          <div className="relative overflow-hidden">
            {/* Shared Plasma background across both sections */}
            <div className="absolute inset-0 z-0">
              <Plasma
                color="#E30613"
                speed={0.5}
                direction="forward"
                scale={1.6}
                opacity={0.55}
                mouseInteractive={true}
              />
            </div>
            {/* Red glow gradient overlay spanning both sections */}
            <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/30 to-background/60 pointer-events-none z-[1]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#E30613]/8 via-transparent to-[#E30613]/8 pointer-events-none z-[1]" />
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] bg-[#E30613]/6 rounded-full blur-[200px] pointer-events-none z-[1]" />

            <div className="relative z-[2]">
              <AboutSection />
              <NewsletterSection />
            </div>
          </div>
        </main>
        <Footer />
      </div>

      {/* Floating bottom navigation bar */}
      <FloatingNavBar />

      {/* Back to top button */}
      <BackToTop />

      {/* Cookie consent banner */}
      <CookieConsent />

      {/* WhatsApp floating button */}
      <WhatsAppButton />

      {/* PWA install banner */}
      <InstallBanner />

      {/* Social proof toast notifications */}
      <SocialProofToast />

      {/* Onboarding tour for first-time visitors */}
      <OnboardingTour />

      {/* Modals */}
      <ProductDetail />
      <CartSidebar />
      <WishlistSidebar />
      <AuthModal />
      <SearchModal />
      <ProductCompare />
    </div>
  );
}
