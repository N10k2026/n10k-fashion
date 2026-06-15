'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Instagram, MessageCircle, Mail, CheckCircle, Loader2, Users } from 'lucide-react';
import { useRef, useEffect, useState, useMemo } from 'react';
import Image from 'next/image';
import { SplitChars, BlurFadeUp, BlurIn } from '@/components/n10k/TextAnimations';
import { gsap, ScrollTrigger } from '@/lib/gsap-init';
import { useScrollVisibleWithRef } from '@/hooks/use-scroll-visible';

export default function NewsletterSection() {
  const cardRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const isVisible = useScrollVisibleWithRef(sectionRef, 0.1);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!cardRef.current) return;

    const ctx = gsap.context(() => {
      gsap.set(cardRef.current, { autoAlpha: 0, y: 40, scale: 0.97 });
      ScrollTrigger.create({
        trigger: cardRef.current,
        start: 'top 80%',
        once: true,
        onEnter: () => {
          gsap.to(cardRef.current, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 1,
            ease: 'power3.out',
          });
        },
      });
    }, cardRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus('loading');
    setErrorMsg('');

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus('success');
        setEmail('');
      } else {
        setStatus('error');
        setErrorMsg(data.error || 'Error al suscribirse');
      }
    } catch {
      setStatus('error');
      setErrorMsg('Error de conexión. Intenta de nuevo.');
    }
  };

  return (
    <section id="newsletter" ref={sectionRef} className={`py-5 sm:py-24 md:py-32 px-4 relative overflow-hidden bg-transparent animate-section-fade-scale ${isVisible ? 'is-visible' : ''}`}>
      {/* ===== Moving Background Text ===== */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-[5%] left-0 w-full">
          <div className="flex whitespace-nowrap" style={{ animation: 'marquee-scroll 45s linear infinite' }}>
            {[...Array(8)].map((_, i) => (
              <span key={`r1-${i}`} className="font-montserrat-black text-[12vw] sm:text-[10vw] md:text-[8vw] uppercase tracking-[0.08em] text-[#E30613]/[0.06] blur-[2px] px-4 select-none">N10K</span>
            ))}
          </div>
        </div>
        <div className="absolute top-[30%] left-0 w-full">
          <div className="flex whitespace-nowrap" style={{ animation: 'marquee-scroll 55s linear infinite reverse' }}>
            {[...Array(6)].map((_, i) => (
              <span key={`r2-${i}`} className="font-montserrat-black text-[14vw] sm:text-[12vw] md:text-[10vw] uppercase tracking-[0.05em] text-[#E30613]/[0.05] blur-[3px] px-6 select-none">CABALLERO</span>
            ))}
          </div>
        </div>
        <div className="absolute top-[60%] left-0 w-full hidden sm:block">
          <div className="flex whitespace-nowrap" style={{ animation: 'marquee-scroll 65s linear infinite' }}>
            {[...Array(8)].map((_, i) => (
              <span key={`r3-${i}`} className="font-montserrat-black text-[11vw] sm:text-[9vw] md:text-[7vw] uppercase tracking-[0.1em] text-[#E30613]/[0.04] blur-[2px] px-4 select-none">NUTRITION10K</span>
            ))}
          </div>
        </div>
        <div className="absolute top-[85%] left-0 w-full hidden sm:block">
          <div className="flex whitespace-nowrap" style={{ animation: 'marquee-scroll 75s linear infinite reverse' }}>
            {[...Array(10)].map((_, i) => (
              <span key={`r4-${i}`} className="font-montserrat-black text-[8vw] sm:text-[7vw] md:text-[5vw] uppercase tracking-[0.12em] text-[#E30613]/[0.04] blur-[1px] px-3 select-none">N10K ✦</span>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#000000]/20 to-transparent" />

      <div className="max-w-2xl mx-auto text-center relative z-10">
        <div ref={cardRef} className="glass-card-pro p-4 sm:p-10 md:p-12">
          <BlurIn delay={0.1} duration={0.8}>
            <div className="mx-auto mb-2 sm:mb-6">
              <Image
                src="/brand/logo-01-n10kcaballero.webp"
                alt="N10K Caballero"
                width={600}
                height={215}
                className="h-10 sm:h-20 md:h-24 w-auto object-contain mx-auto"
                style={{ filter: 'drop-shadow(0 0 15px rgba(227,6,19,0.4))' }}
              />
            </div>
            <p className="text-gradient-red font-montserrat-black text-[10px] sm:text-sm tracking-[0.3em] uppercase mt-2 sm:mt-3">Live Limitless</p>
          </BlurIn>
          <SplitChars
            text="ÚNETE AL MOVIMIENTO"
            tag="h2"
            className="text-base sm:text-3xl md:text-4xl font-montserrat-extrabold text-white tracking-[-0.01em] mb-2 sm:mb-4 break-words"
            staggerDelay={0.04}
            threshold={0.2}
          />
          <BlurFadeUp delay={0.3} duration={0.8} translateY={20} threshold={0.1}>
            <p className="text-gray-400 text-[11px] sm:text-base md:text-lg mb-4 sm:mb-8 leading-relaxed font-montserrat-medium break-words">
              Suscríbete y sé el primero en conocer nuevos drops, ofertas exclusivas y todo lo que pasa en N10K.
            </p>
          </BlurFadeUp>

          {/* Newsletter Email Form */}
          <BlurFadeUp delay={0.35} duration={0.8} translateY={20} threshold={0.1}>
            <form onSubmit={handleSubmit} className="max-w-md mx-auto mb-4 sm:mb-6">
              {/* Social proof text */}
              <div className="flex items-center justify-center gap-1.5 mb-3">
                <Users className="h-3 w-3 text-[#E30613]" />
                <span className="text-[10px] sm:text-xs text-white/50 font-montserrat-semibold">
                  ¡Únete a +2,500 caballeros!
                </span>
              </div>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <div className="newsletter-input-wrapper">
                    <div className="newsletter-input-inner flex items-center">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 z-10 pointer-events-none" />
                      <Input
                        type="email"
                        placeholder="Tu correo electrónico"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); setStatus('idle'); setErrorMsg(''); }}
                        className="bg-[#1A1A1A] border-0 text-white placeholder:text-gray-600 focus-visible:ring-0 pl-10 h-11 sm:h-12 rounded-xl text-sm"
                        aria-label="Correo electrónico para suscripción"
                        disabled={status === 'loading' || status === 'success'}
                      />
                    </div>
                  </div>
                </div>
                <Button
                  type="submit"
                  disabled={status === 'loading' || status === 'success' || !email.trim()}
                  className="newsletter-btn-sparkle bg-[#E30613] hover:bg-[#ff2d34] text-white font-montserrat-bold h-11 sm:h-12 px-4 sm:px-6 rounded-xl tracking-wider uppercase text-xs sm:text-sm shadow-lg shadow-[#E30613]/25 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                >
                  {status === 'loading' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : status === 'success' ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    'Unirme'
                  )}
                </Button>
              </div>
              {status === 'success' && (
                <div ref={formRef} className="relative">
                  <ConfettiDots />
                  <p className="text-green-400 text-xs mt-2 font-montserrat-bold flex items-center justify-center gap-1.5">
                    <CheckCircle className="h-3 w-3" />
                    ¡Te has suscrito exitosamente!
                  </p>
                </div>
              )}
              {status === 'error' && (
                <p className="text-[#E30613] text-xs mt-2 font-montserrat-bold">{errorMsg}</p>
              )}
            </form>
          </BlurFadeUp>

          <BlurFadeUp delay={0.4} duration={0.8} translateY={20} threshold={0.1}>
            <div className="flex items-center gap-3 mb-4 sm:mb-6">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-gray-600 text-[10px] uppercase tracking-widest">o contáctanos</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 max-w-md mx-auto">
              <Button
                asChild
                className="flex-1 bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] hover:opacity-90 text-white font-montserrat-bold h-10 sm:h-14 px-4 sm:px-6 rounded-xl tracking-wider uppercase whitespace-nowrap sm:hover:scale-105 transition-all duration-300 shadow-lg shadow-[#833AB4]/20 cursor-pointer text-xs sm:text-sm cta-shimmer"
              >
                <a href="https://www.instagram.com/n10kstore?igsh=MXZmM284YWx1MXBjbA==" target="_blank" rel="noopener noreferrer">
                  <Instagram className="h-3.5 w-3.5 sm:h-5 sm:w-5 mr-1.5" />
                  Instagram
                </a>
              </Button>
              <Button
                asChild
                className="flex-1 bg-[#25D366] hover:bg-[#20BD5A] text-white font-montserrat-bold h-10 sm:h-14 px-4 sm:px-6 rounded-xl tracking-wider uppercase whitespace-nowrap sm:hover:scale-105 transition-all duration-300 shadow-lg shadow-[#25D366]/20 cursor-pointer text-xs sm:text-sm"
              >
                <a href="https://wa.me/584122880228?text=Hola%20N10K%2C%20quiero%20información%20sobre%20sus%20productos" target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-3.5 w-3.5 sm:h-5 sm:w-5 mr-1.5" />
                  WhatsApp
                </a>
              </Button>
            </div>
          </BlurFadeUp>

          <BlurIn delay={0.6} duration={0.8}>
            <div className="mt-3 sm:mt-6 flex items-center justify-center gap-3 sm:gap-4">
              <div className="flex items-center gap-1 text-gray-500 text-[9px] sm:text-xs">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                Respuesta rápida
              </div>
              <div className="w-px h-3 bg-gray-700" />
              <div className="flex items-center gap-1 text-gray-500 text-[9px] sm:text-xs">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" style={{ animationDelay: '0.5s' }} />
                Atención personalizada
              </div>
            </div>
          </BlurIn>
        </div>
      </div>
    </section>
  );
}

/** Confetti dots component for success state */
function ConfettiDots() {
  const dots = useMemo(() => {
    const colors = ['#E30613', '#ff6b35', '#ff2d34', '#059669', '#D97706', '#ffffff'];
    return Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      color: colors[i % colors.length],
      left: `${10 + Math.random() * 80}%`,
      delay: `${Math.random() * 0.5}s`,
      size: `${3 + Math.random() * 4}px`,
    }));
  }, []);

  return (
    <>
      {dots.map((dot) => (
        <span
          key={dot.id}
          className="confetti-dot"
          style={{
            backgroundColor: dot.color,
            left: dot.left,
            bottom: '100%',
            width: dot.size,
            height: dot.size,
            animationDelay: dot.delay,
          }}
        />
      ))}
    </>
  );
}
