'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useCartStore } from '@/lib/store';
import { X } from 'lucide-react';

interface ToastMessage {
  id: number;
  avatar: string;
  name: string;
  city: string;
  action: string;
  product: string;
  time: string;
  color: string;
}

const spanishNames = [
  'Carlos', 'Miguel', 'José', 'Antonio', 'Pedro', 'Luis', 'Diego', 'Andrés',
  'María', 'Ana', 'Gabriela', 'Valentina', 'Camila', 'Isabella', 'Daniela', 'Alejandra',
];

const venezuelanCities = [
  'Caracas', 'Maracaibo', 'Valencia', 'Barquisimeto', 'Maracay', 'Guayana', 'Mérida',
];

const actions = [
  { template: (n: string, c: string, p: string, t: string) => `${n} de ${c} compró ${p} hace ${t}`, type: 'purchase' },
  { template: (n: string, c: string, p: string, t: string) => `${n} de ${c} agregó ${p} a su carrito`, type: 'cart' },
  { template: (_n: string, c: string, p: string, t: string) => `${c} personas están viendo ${p}`, type: 'viewing' },
];

const timeAgo = ['2 horas', '1 hora', '30 min', '15 min', '5 min', 'ahora'];

const avatarColors = [
  '#E30613', '#2563EB', '#059669', '#D97706', '#7C3AED', '#DB2777', '#0891B2',
];

let toastIdCounter = 0;

function generateToast(products: { name: string }[]): ToastMessage | null {
  if (products.length === 0) return null;
  const product = products[Math.floor(Math.random() * products.length)];
  const name = spanishNames[Math.floor(Math.random() * spanishNames.length)];
  const city = venezuelanCities[Math.floor(Math.random() * venezuelanCities.length)];
  const action = actions[Math.floor(Math.random() * actions.length)];
  const time = timeAgo[Math.floor(Math.random() * timeAgo.length)];
  const color = avatarColors[Math.floor(Math.random() * avatarColors.length)];

  return {
    id: ++toastIdCounter,
    avatar: name.charAt(0).toUpperCase(),
    name,
    city: action.type === 'viewing' ? String(Math.floor(Math.random() * 20) + 3) : city,
    action: action.template(name, action.type === 'viewing' ? '' : city, product.name, time).replace('  ', ' '),
    product: product.name,
    time,
    color,
  };
}

export default function SocialProofToast() {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hasBeen10s, setHasBeen10s] = useState(false);
  const products = useCartStore((state) => state.products);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismissRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Wait 10 seconds before showing first toast
  useEffect(() => {
    const t = setTimeout(() => setHasBeen10s(true), 10000);
    return () => clearTimeout(t);
  }, []);

  const hideToast = useCallback(() => {
    setIsVisible(false);
    if (dismissRef.current) clearTimeout(dismissRef.current);
    dismissRef.current = setTimeout(() => setToast(null), 400);
  }, []);

  // Show periodic toasts
  useEffect(() => {
    if (!hasBeen10s || products.length === 0) return;

    const showNext = () => {
      const newToast = generateToast(products);
      if (!newToast) return;
      setToast(newToast);
      // Small delay before slide-in animation
      requestAnimationFrame(() => {
        setIsVisible(true);
      });
      // Auto-dismiss after 4 seconds
      dismissRef.current = setTimeout(hideToast, 4000);
      // Schedule next toast (15-25 seconds)
      const delay = 15000 + Math.random() * 10000;
      timerRef.current = setTimeout(showNext, delay);
    };

    // First toast after 2-5 seconds of being enabled
    const initialDelay = 2000 + Math.random() * 3000;
    timerRef.current = setTimeout(showNext, initialDelay);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (dismissRef.current) clearTimeout(dismissRef.current);
    };
  }, [hasBeen10s, products, hideToast]);

  if (!toast) return null;

  return (
    <div
      className={`fixed bottom-20 sm:bottom-6 left-4 sm:left-6 z-[60] max-w-[300px] transition-all duration-400 ease-out ${
        isVisible
          ? 'translate-y-0 opacity-100'
          : 'translate-y-4 opacity-0 pointer-events-none'
      }`}
    >
      <div className="bg-[#1A1A1A]/95 backdrop-blur-md border border-white/10 rounded-xl p-3 shadow-2xl shadow-black/40 flex items-start gap-3">
        {/* Avatar circle */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
          style={{ backgroundColor: toast.color }}
        >
          {toast.avatar}
        </div>
        {/* Message */}
        <div className="flex-1 min-w-0">
          <p className="text-white/80 text-[11px] leading-snug font-montserrat-medium">
            {toast.action}
          </p>
          <p className="text-white/30 text-[9px] mt-0.5 font-montserrat-medium">Verificado por N10K</p>
        </div>
        {/* Dismiss button */}
        <button
          className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-white/30 hover:text-white/60 transition-colors cursor-pointer"
          onClick={hideToast}
          aria-label="Cerrar notificación"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
