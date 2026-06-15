'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { X, ChevronRight, Sparkles } from 'lucide-react';

interface TourStep {
  title: string;
  description: string;
  targetSelector?: string; // CSS selector for the element to highlight
  position: 'center' | 'top' | 'bottom' | 'left' | 'right';
}

const tourSteps: TourStep[] = [
  {
    title: '¡Bienvenido a N10K!',
    description: 'Descubre ropa masculina con estilo y actitud. Te guiaremos por las funciones principales de nuestra tienda.',
    position: 'center',
  },
  {
    title: 'Explora nuestra colección',
    description: 'Navega por nuestra selección de hoodies, suéters, franelas y shorts. Filtra por categoría y precio.',
    targetSelector: '#collection',
    position: 'top',
  },
  {
    title: 'Agrega tus favoritos',
    description: 'Guarda las prendas que más te gusten en tu lista de deseos para encontrarlas fácilmente después.',
    targetSelector: '[aria-label="Favoritos"]',
    position: 'bottom',
  },
  {
    title: 'Compra por WhatsApp',
    description: 'Agrega productos al carrito y haz tu pedido directamente por WhatsApp. ¡Rápido y fácil!',
    targetSelector: '[aria-label="Carrito"]',
    position: 'bottom',
  },
  {
    title: '¿Necesitas ayuda?',
    description: 'Nuestro equipo está disponible por WhatsApp para resolver tus dudas. ¡Escríbenos!',
    targetSelector: '[aria-label="Contactar por WhatsApp"]',
    position: 'left',
  },
];

const STORAGE_KEY = 'n10k-onboarding-seen';

export default function OnboardingTour() {
  const [isVisible, setIsVisible] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const tooltipRef = useRef<HTMLDivElement>(null);
  const backdropTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Check if onboarding should show
  useEffect(() => {
    try {
      const seen = localStorage.getItem(STORAGE_KEY);
      if (seen) return;
    } catch {
      // ignore
    }
    // Trigger after 3 seconds
    backdropTimerRef.current = setTimeout(() => {
      setIsVisible(true);
    }, 3000);
    return () => {
      if (backdropTimerRef.current) clearTimeout(backdropTimerRef.current);
    };
  }, []);

  // Calculate position of highlight and tooltip
  const updatePosition = useCallback(() => {
    const step = tourSteps[currentStep];
    if (!step) return;

    if (step.position === 'center' || !step.targetSelector) {
      setTargetRect(null);
      setTooltipPos({ top: window.innerHeight / 2, left: window.innerWidth / 2 });
      return;
    }

    const target = document.querySelector(step.targetSelector);
    if (!target) {
      setTargetRect(null);
      setTooltipPos({ top: window.innerHeight / 2, left: window.innerWidth / 2 });
      return;
    }

    const rect = target.getBoundingClientRect();
    setTargetRect(rect);

    // Calculate tooltip position
    const tooltipWidth = 320;
    const tooltipHeight = 180;
    const gap = 16;

    let top = 0;
    let left = 0;

    switch (step.position) {
      case 'bottom':
        top = rect.bottom + gap;
        left = rect.left + rect.width / 2 - tooltipWidth / 2;
        break;
      case 'top':
        top = rect.top - tooltipHeight - gap;
        left = rect.left + rect.width / 2 - tooltipWidth / 2;
        break;
      case 'left':
        top = rect.top + rect.height / 2 - tooltipHeight / 2;
        left = rect.left - tooltipWidth - gap;
        break;
      case 'right':
        top = rect.top + rect.height / 2 - tooltipHeight / 2;
        left = rect.right + gap;
        break;
    }

    // Clamp to viewport
    top = Math.max(16, Math.min(top, window.innerHeight - tooltipHeight - 16));
    left = Math.max(16, Math.min(left, window.innerWidth - tooltipWidth - 16));

    setTooltipPos({ top, left });
  }, [currentStep]);

  useEffect(() => {
    if (isVisible) {
      // Use rAF to avoid calling setState synchronously inside effect
      const raf = requestAnimationFrame(() => updatePosition());
      window.addEventListener('resize', updatePosition);
      window.addEventListener('scroll', updatePosition, true);
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', updatePosition);
        window.removeEventListener('scroll', updatePosition, true);
      };
    }
  }, [isVisible, updatePosition]);

  const handleFinish = useCallback(() => {
    setIsVisible(false);
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // ignore
    }
  }, []);

  const handleNext = useCallback(() => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      handleFinish();
    }
  }, [currentStep, handleFinish]);

  const handleSkip = useCallback(() => {
    handleFinish();
  }, [handleFinish]);

  if (!isVisible) return null;

  const step = tourSteps[currentStep];
  const isCenter = step.position === 'center';
  const isLast = currentStep === tourSteps.length - 1;

  return (
    <div className="fixed inset-0 z-[300] animate-fade-in" role="dialog" aria-label="Tour de bienvenida" aria-modal="true">
      {/* Semi-transparent backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={handleSkip} />

      {/* Spotlight on highlighted element */}
      {targetRect && (
        <div
          className="absolute rounded-xl shadow-[0_0_0_9999px_rgba(0,0,0,0.7)] transition-all duration-500 ease-out pointer-events-none"
          style={{
            top: targetRect.top - 6,
            left: targetRect.left - 6,
            width: targetRect.width + 12,
            height: targetRect.height + 12,
            boxShadow: '0 0 0 9999px rgba(0,0,0,0.7), 0 0 30px rgba(227,6,19,0.3)',
            border: '2px solid rgba(227,6,19,0.6)',
            zIndex: 301,
          }}
        />
      )}

      {/* Tooltip */}
      <div
        ref={tooltipRef}
        className={`absolute z-[302] w-[300px] sm:w-[340px] transition-all duration-500 ease-out ${
          isCenter
            ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
            : ''
        }`}
        style={isCenter ? undefined : { top: tooltipPos.top, left: tooltipPos.left }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#111]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/50">
          {/* Step number & close */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#E30613] flex items-center justify-center">
                <span className="text-white text-xs font-black">{currentStep + 1}</span>
              </div>
              {currentStep === 0 && (
                <Sparkles className="h-4 w-4 text-[#E30613] animate-pulse" />
              )}
            </div>
            <button
              onClick={handleSkip}
              className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
              aria-label="Omitir tour"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Title */}
          <h3 className="text-lg font-montserrat-extrabold text-white mb-2 tracking-tight">
            {step.title}
          </h3>

          {/* Description */}
          <p className="text-sm text-white/60 leading-relaxed mb-5">
            {step.description}
          </p>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <button
              onClick={handleSkip}
              className="text-xs text-white/30 hover:text-white/60 transition-colors cursor-pointer"
            >
              Omitir
            </button>
            <button
              onClick={handleNext}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#E30613] hover:bg-[#ff2d34] text-white text-sm font-bold rounded-full transition-all duration-300 hover:scale-105 shadow-lg shadow-[#E30613]/25 cursor-pointer"
            >
              {isLast ? '¡Empezar!' : 'Siguiente'}
              {!isLast && <ChevronRight className="h-4 w-4" />}
            </button>
          </div>

          {/* Progress dots */}
          <div className="flex items-center justify-center gap-2 mt-4 pt-3 border-t border-white/5">
            {tourSteps.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentStep(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentStep
                    ? 'w-6 bg-[#E30613]'
                    : idx < currentStep
                      ? 'w-2 bg-[#E30613]/50'
                      : 'w-2 bg-white/20 hover:bg-white/40'
                }`}
                aria-label={`Paso ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
