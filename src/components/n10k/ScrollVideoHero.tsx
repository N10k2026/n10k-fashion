'use client';

import { useRef, useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { gsap, ScrollTrigger } from '@/lib/gsap-init';
import { Button } from '@/components/ui/button';
import { Zap, MessageCircle, ChevronDown } from 'lucide-react';
import Image from 'next/image';

/**
 * ScrollVideoHero — Canvas-based scroll-driven video hero.
 *
 * Flow:
 * 1. Pre-extract ALL video frames as ImageBitmap (loading progress shown)
 * 2. 3D entrance animation on canvas
 * 3. Scroll drives frame-by-frame playback (zero seek latency)
 * 4. When scroll reaches last frame → freeze, flash/light transition
 * 5. Logo + CTAs + WhatsApp animate in over frozen last frame
 * 6. Header & nav reappear, page content is accessible below
 *
 * IMPORTANT: Overlay is rendered via React Portal at body level to avoid
 * GSAP pin's transform creating a new containing block for fixed elements.
 */

const VIDEO_SRC = '/video/hero-banner-hd.mp4';
const FRAME_RATE = 30;
const SCROLL_DISTANCE = '+=400%'; // 300% for video + 100% for overlay display
const BODY_CLASS = 'video-hero-active';

const WHATSAPP_NUMBER = '584122880228';
const WHATSAPP_MESSAGE = 'Hola N10K, quiero información sobre sus productos';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
}

function FloatingParticles() {
  const particles = useMemo<Particle[]>(() => {
    const arr: Particle[] = [];
    for (let i = 0; i < 18; i++) {
      arr.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 2 + Math.random() * 3,
        opacity: 0.1 + Math.random() * 0.25,
        duration: 8 + Math.random() * 12,
        delay: Math.random() * 6,
      });
    }
    return arr;
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-[5]">
      {particles.map((p) => (
        <div
          key={p.id}
          className="floating-particle absolute rounded-full bg-[#E30613]"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function ScrollVideoHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLDivElement>(null);
  const logoImgRef = useRef<HTMLImageElement>(null);
  const taglineRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const whatsappRef = useRef<HTMLDivElement>(null);

  const [extractionProgress, setExtractionProgress] = useState(0);
  const [framesReady, setFramesReady] = useState(false);
  const [showEntrance, setShowEntrance] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);

  const framesRef = useRef<ImageBitmap[]>([]);
  const scrollProgressRef = useRef(0);
  const rafIdRef = useRef(0);
  const currentFrameRef = useRef(-1);
  const canvasReadyRef = useRef(false);
  const overlayTriggeredRef = useRef(false);

  // Portal target — only available on client
  const portalTarget = typeof document !== 'undefined' ? document.body : null;

  // ── Phase 0: Load video & extract frames ──
  useEffect(() => {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.crossOrigin = 'anonymous';
    video.src = VIDEO_SRC;

    const extractFrames = async () => {
      await new Promise<void>((resolve, reject) => {
        const onReady = () => {
          video.removeEventListener('canplaythrough', onReady);
          video.removeEventListener('error', onError);
          resolve();
        };
        const onError = () => {
          video.removeEventListener('canplaythrough', onReady);
          video.removeEventListener('error', onError);
          reject(new Error('Video load failed'));
        };
        if (video.readyState >= 3) {
          resolve();
        } else {
          video.addEventListener('canplaythrough', onReady, { once: true });
          video.addEventListener('error', onError, { once: true });
          video.load();
        }
      });

      const duration = video.duration;
      const totalFrames = Math.floor(duration * FRAME_RATE);
      const frames: ImageBitmap[] = [];

      const offCanvas = document.createElement('canvas');
      offCanvas.width = video.videoWidth;
      offCanvas.height = video.videoHeight;
      const offCtx = offCanvas.getContext('2d')!;

      for (let i = 0; i < totalFrames; i++) {
        video.currentTime = i / FRAME_RATE;
        await new Promise<void>((resolve) => {
          const onSeeked = () => {
            video.removeEventListener('seeked', onSeeked);
            resolve();
          };
          video.addEventListener('seeked', onSeeked, { once: true });
        });

        offCtx.drawImage(video, 0, 0, offCanvas.width, offCanvas.height);

        try {
          const bitmap = await createImageBitmap(offCanvas);
          frames.push(bitmap);
        } catch {
          const snap = document.createElement('canvas');
          snap.width = offCanvas.width;
          snap.height = offCanvas.height;
          snap.getContext('2d')!.drawImage(offCanvas, 0, 0);
          frames.push(snap as unknown as ImageBitmap);
        }

        setExtractionProgress((i + 1) / totalFrames);
      }

      framesRef.current = frames;
      setFramesReady(true);

      video.src = '';
      video.load();
      offCanvas.width = 0;
      offCanvas.height = 0;
    };

    extractFrames().catch((err) => {
      console.error('[ScrollVideoHero] Frame extraction failed:', err);
    });

    return () => {
      framesRef.current.forEach((f) => {
        try { (f as ImageBitmap).close?.(); } catch { /* ok */ }
      });
      framesRef.current = [];
      video.src = '';
      video.load();
      document.body.classList.remove(BODY_CLASS);
    };
  }, []);

  // ── Phase 1: Entrance animation ──
  useEffect(() => {
    if (!framesReady) return;
    document.body.classList.add(BODY_CLASS);
    const timer = setTimeout(() => setShowEntrance(true), 300);
    return () => clearTimeout(timer);
  }, [framesReady]);

  // ── Phase 2: Canvas + ScrollTrigger + Overlay ──
  useEffect(() => {
    if (!framesReady || !sectionRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const section = sectionRef.current;
    const frames = framesRef.current;

    if (frames.length === 0) return;

    // Helper: draw frame to canvas with cover fit
    const drawFrame = (frameIndex: number) => {
      const clampedIndex = Math.max(0, Math.min(frameIndex, frames.length - 1));
      const source = frames[clampedIndex];
      if (!source) return;

      const canvasW = canvas.width;
      const canvasH = canvas.height;
      const sourceW = (source as ImageBitmap).width || (source as HTMLCanvasElement).width;
      const sourceH = (source as ImageBitmap).height || (source as HTMLCanvasElement).height;

      const sourceAspect = sourceW / sourceH;
      const canvasAspect = canvasW / canvasH;

      let drawW: number, drawH: number, drawX: number, drawY: number;
      if (sourceAspect > canvasAspect) {
        drawH = canvasH;
        drawW = canvasH * sourceAspect;
        drawX = (canvasW - drawW) / 2;
        drawY = 0;
      } else {
        drawW = canvasW;
        drawH = canvasW / sourceAspect;
        drawX = 0;
        drawY = (canvasH - drawH) / 2;
      }

      ctx.clearRect(0, 0, canvasW, canvasH);
      ctx.drawImage(source, drawX, drawY, drawW, drawH);
      currentFrameRef.current = clampedIndex;
    };

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      drawFrame(currentFrameRef.current >= 0 ? currentFrameRef.current : 0);
    };

    const ctx = canvas.getContext('2d', { alpha: false })!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    resizeCanvas();
    drawFrame(0);
    canvasReadyRef.current = true;

    // RAF loop
    const tick = () => {
      if (canvasReadyRef.current && frames.length > 0) {
        const targetFrame = Math.floor(scrollProgressRef.current * (frames.length - 1));
        if (targetFrame !== currentFrameRef.current) {
          drawFrame(targetFrame);
        }
      }
      rafIdRef.current = requestAnimationFrame(tick);
    };
    rafIdRef.current = requestAnimationFrame(tick);

    // ── Overlay trigger/hide functions ──
    const triggerOverlay = () => {
      if (overlayTriggeredRef.current) return;
      overlayTriggeredRef.current = true;

      // Freeze canvas on last frame
      drawFrame(frames.length - 1);

      // Show overlay
      setShowOverlay(true);

      // Animate after React renders — use double-rAF to ensure DOM is ready
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!flashRef.current || !overlayRef.current) return;

          const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

          // 1. Flash of light
          tl.fromTo(flashRef.current,
            { opacity: 0 },
            { opacity: 0.8, duration: 0.3 }
          ).to(flashRef.current, { opacity: 0, duration: 0.5 });

          // 2. Overlay background
          tl.fromTo(overlayRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.6 },
            '-=0.3'
          );

          // 3. Badge
          if (badgeRef.current) {
            gsap.set(badgeRef.current, { autoAlpha: 0, y: -20, scale: 0.9 });
            tl.to(badgeRef.current, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8 }, '-=0.3');
          }

          // 4. Logo
          if (brandRef.current) {
            gsap.set(brandRef.current, { autoAlpha: 0, scale: 0.6, y: 60 });
            tl.to(brandRef.current, { autoAlpha: 1, scale: 1, y: 0, duration: 1.4, ease: 'power4.out' }, '-=0.4');
          }

          // 5. Tagline
          if (taglineRef.current) {
            gsap.set(taglineRef.current, { autoAlpha: 0, y: 20 });
            tl.to(taglineRef.current, { autoAlpha: 1, y: 0, duration: 0.8 }, '-=0.3');
          }

          // 6. CTAs
          if (ctaRef.current) {
            gsap.set(ctaRef.current, { autoAlpha: 0, y: 30 });
            tl.to(ctaRef.current, { autoAlpha: 1, y: 0, duration: 0.7 }, '-=0.4');
          }

          // 7. WhatsApp
          if (whatsappRef.current) {
            gsap.set(whatsappRef.current, { autoAlpha: 0, y: 20, scale: 0.8 });
            tl.to(whatsappRef.current, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6 }, '-=0.2');
          }

          // Logo floating
          if (brandRef.current) {
            gsap.to(brandRef.current, { y: -12, duration: 3, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.5 });
          }

          // Logo glow pulse
          if (logoImgRef.current) {
            gsap.to(logoImgRef.current, { filter: 'drop-shadow(0 0 30px rgba(227,6,19,0.6))', duration: 2, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.8 });
          }

          // Badge pulse
          if (badgeRef.current) {
            gsap.to(badgeRef.current, { scale: 1.03, duration: 2, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 2 });
          }
        });
      });
    };

    const hideOverlay = () => {
      if (!overlayTriggeredRef.current) return;
      overlayTriggeredRef.current = false;

      if (overlayRef.current) {
        gsap.to(overlayRef.current, {
          opacity: 0,
          duration: 0.4,
          onComplete: () => setShowOverlay(false),
        });
      } else {
        setShowOverlay(false);
      }
    };

    // GSAP ScrollTrigger
    const gsapCtx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: SCROLL_DISTANCE,
        pin: true,
        pinSpacing: true,
        scrub: 0.1,
        onEnter: () => {
          document.body.classList.add(BODY_CLASS);
        },
        onLeave: () => {
          document.body.classList.remove(BODY_CLASS);
        },
        onEnterBack: () => {
          document.body.classList.add(BODY_CLASS);
        },
        onLeaveBack: () => {
          document.body.classList.remove(BODY_CLASS);
        },
        onUpdate: (self) => {
          // Map progress: 0-0.75 → video frames, 0.75-1.0 → overlay displayed
          const videoProgress = Math.min(self.progress / 0.75, 1);
          scrollProgressRef.current = videoProgress;

          // Trigger overlay when video reaches end (progress >= 0.75)
          if (self.progress >= 0.75 && !overlayTriggeredRef.current) {
            triggerOverlay();
          } else if (self.progress < 0.7 && overlayTriggeredRef.current) {
            hideOverlay();
          }

          // Show/hide header based on scroll position
          if (self.progress < 0.98) {
            document.body.classList.add(BODY_CLASS);
          } else {
            document.body.classList.remove(BODY_CLASS);
          }
        },
      });
    }, section);

    window.addEventListener('resize', resizeCanvas);

    return () => {
      gsapCtx.revert();
      cancelAnimationFrame(rafIdRef.current);
      window.removeEventListener('resize', resizeCanvas);
      canvasReadyRef.current = false;
      document.body.classList.remove(BODY_CLASS);
    };
  }, [framesReady]);

  // WhatsApp click handler
  const handleWhatsApp = () => {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
    window.open(url, '_blank');
  };

  // ── Portal overlay content (renders at body level to avoid GSAP pin transform issues) ──
  const overlayContent = showOverlay ? (
    <>
      {/* Flash of light — rendered at body level via portal */}
      <div
        ref={flashRef}
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 9998,
          opacity: 0,
          background: 'radial-gradient(ellipse at center, rgba(227,6,19,0.5) 0%, rgba(255,255,255,0.3) 40%, transparent 70%)',
        }}
      />

      {/* Hero content overlay — logo + CTAs + WhatsApp over frozen last frame */}
      <div
        ref={overlayRef}
        className="fixed inset-0 flex items-center justify-center"
        style={{ zIndex: 9997, opacity: 0 }}
      >
        {/* Dark gradient overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60 pointer-events-none" />

        {/* Radial red glow behind content */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-[#E30613]/8 rounded-full blur-[150px] pointer-events-none" />

        {/* Floating particles */}
        <FloatingParticles />

        {/* Content */}
        <div className="relative z-10 text-center px-5 sm:px-4 max-w-5xl mx-auto">
          {/* Badge */}
          <div ref={badgeRef} className="inline-flex items-center gap-2 glass-card badge-pulse px-3 sm:px-5 py-2 sm:py-2.5 mb-6 sm:mb-8">
            <Zap className="h-3 w-3 sm:h-4 sm:w-4 text-[#E30613]" />
            <span className="text-animated-gradient text-[10px] sm:text-sm font-montserrat-extrabold tracking-[0.1em] sm:tracking-[0.15em] uppercase whitespace-nowrap">
              Nueva Colección 2026
            </span>
          </div>

          {/* Brand Logo */}
          <div ref={brandRef} className="mb-10 flex justify-center px-2 animate-panda-float">
            <Image
              ref={logoImgRef}
              src="/brand/logo-01-n10kcaballero-xl.webp"
              alt="N10K Caballero"
              width={1200}
              height={431}
              priority
              className="w-[200px] sm:w-[350px] md:w-[420px] lg:w-[500px] h-auto max-w-full"
              style={{
                filter: 'drop-shadow(0 0 20px rgba(227,6,19,0.4)) drop-shadow(0 4px 30px rgba(227,6,19,0.2))',
              }}
            />
          </div>

          {/* Tagline */}
          <div ref={taglineRef} className="mt-4 sm:mt-6 mb-6 sm:mb-10">
            <p className="text-gradient-red font-montserrat-black text-sm sm:text-xl md:text-2xl tracking-[0.3em] sm:tracking-[0.4em] uppercase animate-text-glow">
              LIVE LIMITLESS
            </p>
          </div>

          {/* CTAs */}
          <div ref={ctaRef} className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center">
            <div className="shimmer-border rounded-2xl p-[2px]">
              <Button
                size="lg"
                className="bg-[#E30613] hover:bg-[#ff1a22] text-white font-montserrat-black text-sm sm:text-base px-6 sm:px-8 py-5 sm:py-6 rounded-2xl tracking-[0.1em] uppercase shadow-lg shadow-[#E30613]/25 hover:shadow-[#E30613]/40 hover:scale-105 hover:-translate-y-0.5 transition-all duration-300 btn-press btn-inner-highlight cta-shimmer w-full"
                asChild
              >
                <a href="#collection">Comprar Ahora</a>
              </Button>
            </div>
            <div className="shimmer-border rounded-2xl p-[2px]">
              <Button
                variant="outline"
                size="lg"
                className="bg-background/80 backdrop-blur-sm border border-white/10 text-foreground hover:bg-foreground/5 font-montserrat-bold text-sm sm:text-base px-6 sm:px-8 py-5 sm:py-6 rounded-2xl tracking-[0.1em] uppercase hover:scale-105 hover:-translate-y-0.5 transition-all duration-300 btn-press btn-inner-highlight w-full"
                asChild
              >
                <a href="#new-arrivals">Ver Novedades</a>
              </Button>
            </div>
          </div>

          {/* WhatsApp Contact Button — appears as part of the overlay */}
          <div ref={whatsappRef} className="mt-8 sm:mt-10">
            <button
              onClick={handleWhatsApp}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#25D366] hover:bg-[#20bd5a] text-white font-montserrat-bold text-sm sm:text-base rounded-2xl shadow-lg shadow-[#25D366]/25 hover:shadow-[#25D366]/40 hover:scale-105 transition-all duration-300 cursor-pointer"
              aria-label="Contactar por WhatsApp"
            >
              <MessageCircle className="h-5 w-5 fill-white" />
              Contáctanos por WhatsApp
            </button>
          </div>
        </div>

        {/* Floating accent circles */}
        <div className="absolute top-[15%] right-[10%] w-2 h-2 bg-[#E30613]/30 rounded-full animate-float z-[5]" style={{ animationDelay: '0.5s' }} />
        <div className="absolute top-[60%] left-[5%] w-1.5 h-1.5 bg-[#E30613]/20 rounded-full animate-float z-[5]" style={{ animationDelay: '1.5s' }} />
        <div className="absolute bottom-[20%] right-[15%] w-1 h-1 bg-[#E30613]/15 rounded-full animate-float z-[5]" style={{ animationDelay: '2s' }} />
      </div>
    </>
  ) : null;

  return (
    <section
      ref={sectionRef}
      id="scroll-video-hero"
      className="relative w-full h-screen overflow-hidden bg-black"
    >
      {/* Loading overlay */}
      {!framesReady && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black">
          <div className="mb-6">
            <span className="text-2xl font-bold tracking-[0.3em] text-white/90">
              N10K
            </span>
          </div>
          <div className="w-48 h-[2px] bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#E30613] rounded-full transition-all duration-200 ease-out"
              style={{ width: `${Math.round(extractionProgress * 100)}%` }}
            />
          </div>
          <span className="mt-3 text-xs text-white/40 tracking-widest uppercase">
            {Math.round(extractionProgress * 100)}%
          </span>
        </div>
      )}

      {/* Canvas wrapper with entrance animation */}
      <div
        ref={wrapRef}
        className={`absolute inset-0 will-change-transform ${
          showEntrance ? 'hero-video-entered' : 'hero-video-hidden'
        }`}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          style={{ display: 'block' }}
        />
      </div>

      {/* Vignette — always visible */}
      {framesReady && (
        <div
          className="absolute inset-0 pointer-events-none z-[2]"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.4) 100%)',
          }}
        />
      )}

      {/* Scroll hint — LARGE and CENTERED above video, only before overlay */}
      {framesReady && !showOverlay && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none">
          <div className="flex flex-col items-center gap-4 animate-scroll-hint-large">
            <span className="text-base sm:text-lg md:text-xl tracking-[0.4em] sm:tracking-[0.5em] uppercase text-white/60 font-montserrat-bold">
              Scroll
            </span>
            <div className="flex flex-col items-center gap-1">
              <ChevronDown className="h-8 w-8 sm:h-10 sm:w-10 text-[#E30613]/70 animate-bounce" style={{ animationDuration: '1.5s' }} />
              <ChevronDown className="h-6 w-6 sm:h-8 sm:w-8 text-white/30 -mt-4 animate-bounce" style={{ animationDuration: '1.5s', animationDelay: '0.15s' }} />
            </div>
          </div>
        </div>
      )}

      {/* Portal overlay — rendered at body level to avoid GSAP pin transform issues */}
      {portalTarget && createPortal(overlayContent, portalTarget)}
    </section>
  );
}
