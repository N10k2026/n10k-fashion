'use client';

import { useCartStore, selectTotalItems } from '@/lib/store';
import { useAuthStore } from '@/lib/auth-store';
import { ShoppingCart, Menu, X, Search, User, Heart, Sun, Moon } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { useTheme } from 'next-themes';

export default function Header() {
  // Zustand selectors — subscribe only to what we need
  const setOpen = useCartStore((state) => state.setOpen);
  const wishlist = useCartStore((state) => state.wishlist);
  const setWishlistOpen = useCartStore((state) => state.setWishlistOpen);
  const setSearchOpen = useCartStore((state) => state.setSearchOpen);

  const user = useAuthStore((state) => state.user);
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen);
  const setAuthMode = useAuthStore((state) => state.setAuthMode);

  const { setTheme } = useTheme();

  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  // Derived: use selector for totalItems (PERF-9)
  const totalItems = useCartStore(selectTotalItems);

  const isSearchOpen = useCartStore((state) => state.isSearchOpen);

  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Inicio', href: '#hero' },
    { label: 'Colección', href: '#collection' },
    { label: 'Novedades', href: '#new-arrivals' },
    { label: 'Nosotros', href: '#about' },
    { label: 'Contacto', href: '#contact' },
  ];

  const handleNavClick = (href: string) => {
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAccountClick = () => {
    setMenuOpen(false);
    if (user) {
      setAuthMode('profile');
    } else {
      setAuthMode('login');
    }
    setAuthModalOpen(true);
  };

  const toggleTheme = () => {
    // Toggle between dark and light by checking the current class on html
    const isDark = document.documentElement.classList.contains('dark');
    setTheme(isDark ? 'light' : 'dark');
  };

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-background/80 backdrop-blur-xl shadow-lg shadow-[#E30613]/5 border-b border-border/50'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <a
            href="#hero"
            className="flex items-center gap-2 group"
            onClick={(e) => { e.preventDefault(); handleNavClick('#hero'); }}
          >
            <Image
              src="/brand/logo-2-n10kcaballero.webp"
              alt="N10K Caballero"
              width={400}
              height={132}
              className="h-9 sm:h-11 w-auto object-contain group-hover:drop-shadow-[0_0_8px_rgba(227,6,19,0.5)] transition-all duration-300 dark:drop-shadow-none"
              priority
            />
          </a>

          {/* Desktop Nav */}
          <nav aria-label="Menú principal" className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => { e.preventDefault(); handleNavClick(link.href); }}
                className="text-sm font-montserrat-bold text-muted-foreground hover:text-[#E30613] transition-colors duration-300 tracking-[0.08em]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Search */}
            <Button
              variant="ghost"
              size="icon"
              className={`text-muted-foreground hover:text-[#E30613] hover:bg-transparent transition-colors duration-300 ${isSearchOpen ? 'text-[#E30613]' : ''}`}
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar"
            >
              <Search className="h-5 w-5" />
            </Button>

            {/* Theme Toggle — CSS-based to avoid hydration mismatch */}
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-[#E30613] hover:bg-transparent transition-colors duration-300"
              onClick={toggleTheme}
              aria-label="Cambiar tema"
            >
              <Sun className="h-5 w-5 transition-transform duration-300 hover:rotate-45 hidden dark:block" />
              <Moon className="h-5 w-5 transition-transform duration-300 hover:-rotate-12 block dark:hidden" />
            </Button>

            {/* Account */}
            <Button
              variant="ghost"
              size="icon"
              className="relative text-muted-foreground hover:text-[#E30613] hover:bg-transparent transition-colors duration-300"
              onClick={handleAccountClick}
              aria-label="Cuenta"
            >
              {user ? (
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#E30613] to-[#ff4d4f] flex items-center justify-center">
                  <span className="text-[10px] font-black text-white">{user.name.charAt(0).toUpperCase()}</span>
                </div>
              ) : (
                <User className="h-5 w-5" />
              )}
            </Button>

            {/* Wishlist */}
            <Button
              variant="ghost"
              size="icon"
              className="relative text-muted-foreground hover:text-[#E30613] hover:bg-transparent transition-colors duration-300"
              onClick={() => setWishlistOpen(true)}
              aria-label="Favoritos"
            >
              <Heart className="h-5 w-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#E30613] text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse-red">
                  {wishlist.length}
                </span>
              )}
            </Button>

            {/* Cart */}
            <Button
              variant="ghost"
              size="icon"
              className="relative text-muted-foreground hover:text-[#E30613] hover:bg-transparent transition-colors duration-300"
              onClick={() => setOpen(true)}
              aria-label="Carrito"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#E30613] text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse-red">
                  {totalItems}
                </span>
              )}
            </Button>

            {/* Mobile menu */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-muted-foreground hover:text-[#E30613] hover:bg-transparent transition-colors duration-300"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu - Slide in from right */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 top-16 z-50 pointer-events-none">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto animate-fade-in"
            onClick={() => setMenuOpen(false)}
          />
          {/* Menu panel */}
          <nav className="absolute right-0 top-0 h-full w-72 bg-card/98 backdrop-blur-2xl border-l border-border pointer-events-auto animate-slide-in-right">
            <div className="flex flex-col px-5 py-6 gap-1">
              {/* User info at top */}
              {user && (
                <div className="flex items-center gap-3 pb-4 mb-2 border-b border-border">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#E30613] to-[#ff4d4f] flex items-center justify-center">
                    <span className="text-xs font-montserrat-black text-white">{user.name.charAt(0).toUpperCase()}</span>
                  </div>
                  <div>
                    <p className="text-foreground text-sm font-montserrat-bold">{user.name}</p>
                    <p className="text-muted-foreground text-[10px]">{user.email}</p>
                  </div>
                </div>
              )}

              {navLinks.map((link) => {
                const isActive = typeof window !== 'undefined' && window.location.hash === link.href;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => { e.preventDefault(); handleNavClick(link.href); }}
                    className={`flex items-center gap-3 text-sm font-montserrat-bold py-3 px-3 rounded-xl transition-all duration-300 tracking-[0.06em] ${
                      isActive
                        ? 'text-[#E30613] bg-[#E30613]/10'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent/10'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}

              {/* Divider */}
              <div className="h-px bg-border my-2" />

              {/* Theme toggle in mobile menu */}
              <button
                onClick={toggleTheme}
                className="flex items-center gap-3 text-sm font-montserrat-bold text-muted-foreground hover:text-[#E30613] transition-colors duration-300 py-3 px-3 rounded-xl hover:bg-accent/10 tracking-[0.06em] cursor-pointer"
              >
                <Sun className="h-4 w-4 hidden dark:block" />
                <Moon className="h-4 w-4 block dark:hidden" />
                <span className="dark:hidden">Modo Oscuro</span>
                <span className="hidden dark:inline">Modo Claro</span>
              </button>

              {/* Account */}
              <button
                onClick={handleAccountClick}
                className="flex items-center gap-3 text-sm font-montserrat-bold text-muted-foreground hover:text-[#E30613] transition-colors duration-300 py-3 px-3 rounded-xl hover:bg-accent/10 tracking-[0.06em] cursor-pointer"
              >
                <User className="h-4 w-4" />
                {user ? 'Mi Cuenta' : 'Iniciar Sesión'}
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
