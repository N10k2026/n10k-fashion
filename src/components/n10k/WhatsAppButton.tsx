'use client';

import { useState, useEffect, useCallback } from 'react';
import { MessageCircle } from 'lucide-react';

const WHATSAPP_NUMBER = '584122880228';
const WHATSAPP_MESSAGE = 'Hola N10K, quiero información sobre sus productos';

export default function WhatsAppButton() {
  const [showTooltip, setShowTooltip] = useState(false);
  const [cookieVisible, setCookieVisible] = useState(true);

  // Check if cookie consent is visible
  useEffect(() => {
    const checkCookie = () => {
      const consent = localStorage.getItem('n10k-cookie-consent');
      setCookieVisible(!consent);
    };
    checkCookie();
    // Poll for changes (cookie consent sets localStorage on accept/reject)
    const interval = setInterval(checkCookie, 500);
    return () => clearInterval(interval);
  }, []);

  // Show tooltip briefly on first render
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTooltip(true);
      const hideTimer = setTimeout(() => setShowTooltip(false), 3000);
      return () => clearTimeout(hideTimer);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleClick = useCallback(() => {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
    window.open(url, '_blank');
  }, []);

  const handleMouseEnter = useCallback(() => {
    setShowTooltip(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    // Hide after 3 seconds on hover
    const timer = setTimeout(() => setShowTooltip(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  // Don't render while cookie consent is visible
  if (cookieVisible) return null;

  return (
    <div className="fixed bottom-20 sm:bottom-24 right-4 sm:right-6 z-40" data-whatsapp-btn>
      {/* Tooltip */}
      <div
        className={`absolute bottom-full right-0 mb-3 px-3 py-2 bg-[#1A1A1A] border border-white/10 rounded-xl shadow-2xl shadow-black/50 whitespace-nowrap transition-all duration-500 pointer-events-none ${
          showTooltip
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-2'
        }`}
      >
        <p className="text-white text-xs font-bold">¿Necesitas ayuda?</p>
        <p className="text-white/50 text-[10px]">Escríbenos por WhatsApp</p>
        {/* Arrow */}
        <div className="absolute -bottom-1.5 right-4 w-3 h-3 bg-[#1A1A1A] border-r border-b border-white/10 rotate-45" />
      </div>

      {/* Pulse ring */}
      <div className="absolute inset-0 rounded-full bg-[#25D366]/30 animate-ping" style={{ animationDuration: '2s' }} />

      {/* Button */}
      <button
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="relative w-14 h-14 rounded-full bg-[#25D366] flex items-center justify-center shadow-lg shadow-[#25D366]/30 hover:bg-[#20bd5a] hover:scale-110 transition-all duration-300 cursor-pointer"
        aria-label="Contactar por WhatsApp"
      >
        <MessageCircle className="h-6 w-6 text-white fill-white" />
      </button>
    </div>
  );
}
