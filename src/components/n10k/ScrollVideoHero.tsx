'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap-init';

/**
 * ScrollVideoHero — Full-screen cinematic hero with scroll-driven video playback.
 *
 * - Video fills entire viewport at 1080p 60fps quality
 * - CSS keyframe entrance animation (3D rotate + blur → clear)
 * - requestAnimationFrame drives smooth 60fps scroll-based video playback
 * - GSAP ScrollTrigger pins section and tracks progress
 * - Text overlays fade based on scroll position
 */
export default function ScrollVideoHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoWrapRef = useRef<HTMLDivElement>(null);
  const textOverlayRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [showEntrance, setShowEntrance] = useState(false);
  const rafIdRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const videoReadyRef = useRef(false);

  // Video readiness handler — called by video events (not from effect)
  const handleVideoReady = useCallback(() => {
    if (!videoReadyRef.current) {
      videoReadyRef.current = true;
      setIsVideoReady(true);
    }
  }, []);

  // Phase 1: Entrance animation — triggered once video is ready
  useEffect(() => {
    if (!isVideoReady) return;
    const timer = setTimeout(() => setShowEntrance(true), 150);
    return () => clearTimeout(timer);
  }, [isVideoReady]);

  // Phase 2: Check if video was already cached + set up scroll-driven playback
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // If video was already loaded from cache before React mounted,
    // trigger readiness via a microtask (avoids sync setState in effect)
    if (video.readyState >= 3 && !videoReadyRef.current) {
      queueMicrotask(() => handleVideoReady());
    }

    if (!isVideoReady || !sectionRef.current) return;

    const section = sectionRef.current;

    video.pause();
    video.currentTime = 0;

    // RAF loop: smoothly seeks video based on scroll progress
    const tick = () => {
      if (video.duration) {
        const targetTime = scrollProgressRef.current * video.duration;
        if (Math.abs(video.currentTime - targetTime) > 0.016) {
          video.currentTime = targetTime;
        }
      }
      rafIdRef.current = requestAnimationFrame(tick);
    };
    rafIdRef.current = requestAnimationFrame(tick);

    // GSAP ScrollTrigger for pinning + progress tracking
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=300%',
        pin: true,
        pinSpacing: true,
        scrub: 0.5,
        onUpdate: (self) => {
          const progress = self.progress;
          scrollProgressRef.current = progress;

          // Text overlay fades out
          if (textOverlayRef.current) {
            textOverlayRef.current.style.opacity = String(Math.max(0, 1 - progress * 2.5));
            textOverlayRef.current.style.transform = `translateY(${progress * -30}px)`;
          }

          // Scroll hint fades out
          if (scrollHintRef.current) {
            scrollHintRef.current.style.opacity = String(Math.max(0, 1 - progress * 5));
          }

          // Vignette deepens
          if (vignetteRef.current) {
            vignetteRef.current.style.opacity = String(0.3 + progress * 0.4);
          }

          // Video wrapper: subtle scale-down + brightness shift
          if (videoWrapRef.current) {
            const scale = 1 - progress * 0.05;
            const brightness = 1 - progress * 0.2;
            videoWrapRef.current.style.transform = `scale(${scale})`;
            videoWrapRef.current.style.filter = `brightness(${brightness})`;
          }
        },
      });
    }, section);

    return () => {
      ctx.revert();
      cancelAnimationFrame(rafIdRef.current);
    };
  }, [isVideoReady, handleVideoReady]);

  return (
    <section
      ref={sectionRef}
      id="scroll-video-hero"
      className="relative w-full h-screen overflow-hidden bg-black"
    >
      {/* Video wrapper — CSS entrance animation */}
      <div
        ref={videoWrapRef}
        className={`absolute inset-0 will-change-transform ${showEntrance ? 'hero-video-entered' : 'hero-video-hidden'}`}
        style={{
          transition: 'transform 0.4s ease-out, filter 0.4s ease-out',
        }}
      >
        <video
          ref={videoRef}
          src="/video/hero-banner-60fps.mp4"
          muted
          playsInline
          preload="auto"
          onCanPlayThrough={handleVideoReady}
          onLoadedData={handleVideoReady}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Dark vignette overlay */}
      <div
        ref={vignetteRef}
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.5) 100%)',
          opacity: 0.3,
          transition: 'opacity 0.3s ease',
        }}
      />

      {/* Top gradient */}
      <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-black/60 to-transparent z-20 pointer-events-none" />

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/70 to-transparent z-30 pointer-events-none" />

      {/* Red accent glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[700px] h-[220px] bg-[#E30613]/10 rounded-full blur-[120px] z-[25] pointer-events-none" />

      {/* Text overlay */}
      <div
        ref={textOverlayRef}
        className={`absolute inset-0 z-30 flex flex-col items-center justify-end pb-28 sm:pb-36 pointer-events-none ${showEntrance ? 'hero-text-entered' : 'hero-text-hidden'}`}
      >
        <p className="text-white/50 text-[10px] sm:text-xs font-montserrat-bold tracking-[0.5em] uppercase mb-4">
          N10K Caballero
        </p>
        <h2 className="text-white text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-montserrat-black tracking-tight text-center leading-none mb-4">
          <span className="text-gradient-red">LIVE</span>{' '}
          <span>LIMITLESS</span>
        </h2>
        <p className="text-white/35 text-xs sm:text-sm font-montserrat-semibold tracking-[0.2em] uppercase">
          Nueva Colección 2026
        </p>
      </div>

      {/* Scroll hint */}
      <div
        ref={scrollHintRef}
        className={`absolute bottom-8 sm:bottom-10 left-1/2 -translate-x-1/2 z-40 text-center pointer-events-none ${showEntrance ? 'hero-hint-entered' : 'hero-hint-hidden'}`}
      >
        <div className="flex justify-center mb-2">
          <div className="w-5 h-8 border border-white/20 rounded-full flex justify-center pt-1.5">
            <div className="w-1 h-2 bg-white/50 rounded-full animate-scroll-indicator" />
          </div>
        </div>
        <p className="text-white/25 text-[9px] font-montserrat-semibold tracking-[0.3em] uppercase">
          Scroll
        </p>
      </div>
    </section>
  );
}
