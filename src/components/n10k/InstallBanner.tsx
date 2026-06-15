'use client';

import { useState, useEffect, useCallback } from 'react';
import { X, Download, Smartphone } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallBanner() {
  const [showBanner, setShowBanner] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !!localStorage.getItem('n10k-install-dismissed');
  });

  // Capture the beforeinstallprompt event
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Show banner after 30 seconds on mobile
  useEffect(() => {
    if (dismissed) return;
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768;
    if (!isMobile) return;

    const timer = setTimeout(() => {
      setShowBanner(true);
    }, 30000);

    return () => clearTimeout(timer);
  }, [dismissed]);

  const handleInstall = useCallback(async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowBanner(false);
      }
      setInstallPrompt(null);
    } else {
      // Fallback: show instructions
      toast({ title: 'Instalar N10K', description: 'Usa el menú del navegador y selecciona "Agregar a pantalla de inicio"' });
    }
  }, [installPrompt]);

  const handleDismiss = useCallback(() => {
    setShowBanner(false);
    localStorage.setItem('n10k-install-dismissed', 'true');
  }, []);

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:w-80 z-[60] animate-slide-up">
      <div className="bg-[#111] border border-[#E30613]/30 rounded-2xl p-4 shadow-2xl shadow-black/50 backdrop-blur-xl relative">
        <button
          onClick={handleDismiss}
          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors cursor-pointer"
          aria-label="Cerrar"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E30613]/15 flex items-center justify-center flex-shrink-0">
            <Smartphone className="h-5 w-5 text-[#E30613]" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-montserrat-bold text-white mb-0.5">Instalar App</h3>
            <p className="text-[11px] text-white/50 font-montserrat-medium leading-relaxed mb-3">
              Agrega N10K a tu pantalla de inicio para una experiencia más rápida y sin navegador.
            </p>
            <button
              onClick={handleInstall}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E30613] text-white text-xs font-montserrat-bold tracking-wider uppercase hover:bg-[#ff2d34] transition-colors cursor-pointer shadow-lg shadow-[#E30613]/25"
            >
              <Download className="h-3.5 w-3.5" />
              Instalar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
