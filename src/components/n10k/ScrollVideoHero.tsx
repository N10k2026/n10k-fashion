'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap-init';

/**
 * ScrollVideoHero — Cinematic full-viewport hero with scroll-driven video playback.
 *
 * - Automatic cinematic 3D entrance animation (blur + rotate → clear) over ~1.5s
 * - Scroll drives video frame-by-frame playback (forward/back)
 * - Text overlays fade based on scroll position
 * - Dark moody aesthetic matching N10K brand
 */
export default function ScrollVideoHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const textOverlayRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const hasAnimatedRef = useRef(false);

  // Video readiness
  const handleVideoReady = useCallback(() => {
    setIsVideoReady(true);
  }, []);

  // Cinematic entrance animation + scroll-driven playback
  useEffect(() => {
    if (!isVideoReady || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const video = videoRef.current;
    const section = sectionRef.current;
    const wrapper = wrapperRef.current;

    if (!video || !section || !wrapper) return;

    video.pause();
    video.currentTime = 0;

    const ctx = gsap.context(() => {
      // ─── Phase 1: Cinematic 3D Entrance Animation ───
      // Set initial state: 3D rotated, blurred, off-position
      gsap.set(wrapper, {
        opacity: 0,
        scale: 0.6,
        rotationX: 80,
        rotationY: 105,
        rotationZ: 40,
        x: -370,
        y: 50,
        z: 390,
        filter: 'blur(20px)',
        transformPerspective: 1200,
        force3D: true,
      });

      // Entrance timeline
      const entranceTl = gsap.timeline({});

      entranceTl.to(wrapper, {
        opacity: 1,
        scale: 1,
        rotationX: 0,
        rotationY: 0,
        rotationZ: 0,
        x: 0,
        y: 0,
        z: 0,
        filter: 'blur(0px)',
        duration: 1.8,
        ease: 'power3.out',
        delay: 0.3,
      });

      // Text overlay fade in after entrance
      if (textOverlayRef.current) {
        gsap.fromTo(textOverlayRef.current,
          { autoAlpha: 0, y: 30 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            ease: 'power2.out',
          }
        );
        // Delay the text entrance
        entranceTl.add(() => {}, 0); // placeholder
      }

      // Scroll hint fade in
      if (scrollHintRef.current) {
        gsap.fromTo(scrollHintRef.current,
          { autoAlpha: 0 },
          {
            autoAlpha: 1,
            duration: 0.8,
            ease: 'power2.out',
            delay: 2,
          }
        );
      }

      // ─── Phase 2: Scroll-driven video playback + effects ───
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=250%',
        pin: true,
        pinSpacing: true,
        scrub: 1,
        onUpdate: (self) => {
          const progress = self.progress;

          // Drive video currentTime
          if (video.duration) {
            video.currentTime = progress * video.duration;
          }

          // Subtle scale-down + slight shift as user scrolls
          const scale = 1 - progress * 0.08;
          const translateY = progress * 20;
          const blur = progress * 2;
          const brightness = 1 - progress * 0.15;

          gsap.set(wrapper, {
            scale: scale,
            y: translateY,
            filter: `blur(${blur}px) brightness(${brightness})`,
            force3D: true,
            overwrite: 'auto',
          });

          // Text overlay fades out
          if (textOverlayRef.current) {
            gsap.set(textOverlayRef.current, {
              autoAlpha: Math.max(0, 1 - progress * 2.5),
              overwrite: 'auto',
            });
          }

          // Scroll hint fades out
          if (scrollHintRef.current) {
            gsap.set(scrollHintRef.current, {
              autoAlpha: Math.max(0, 1 - progress * 5),
              overwrite: 'auto',
            });
          }

          // Vignette deepens
          if (vignetteRef.current) {
            gsap.set(vignetteRef.current, {
              autoAlpha: 0.4 + progress * 0.3,
              overwrite: 'auto',
            });
          }
        },
      });
    }, section);

    return () => ctx.revert();
  }, [isVideoReady]);

  return (
    <section
      ref={sectionRef}
      id="scroll-video-hero"
      className="relative w-full h-screen overflow-hidden bg-black"
    >
      {/* Video wrapper — receives 3D transforms */}
      <div
        ref={wrapperRef}
        className="absolute inset-0 flex items-center justify-center"
        style={{
          opacity: 0,
          willChange: 'transform, filter, opacity',
          transformStyle: 'preserve-3d',
          backfaceVisibility: 'hidden',
        }}
      >
        <video
          ref={videoRef}
          src="/video/hero-banner.mp4"
          muted
          playsInline
          preload="auto"
          onCanPlayThrough={handleVideoReady}
          onLoadedData={handleVideoReady}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Dark vignette overlay — deepens on scroll */}
      <div
        ref={vignetteRef}
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.4) 100%)',
          opacity: 0.4,
        }}
      />

      {/* Top gradient — for header readability */}
      <div
        className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/50 to-transparent z-20 pointer-events-none"
      />

      {/* Bottom gradient — smooth transition to next section */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/60 to-transparent z-30 pointer-events-none" />

      {/* Red accent glow at bottom */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-[#E30613]/8 rounded-full blur-[100px] z-[25] pointer-events-none" />

      {/* Text overlay — N10K branding on top of video */}
      <div
        ref={textOverlayRef}
        className="absolute inset-0 z-30 flex flex-col items-center justify-end pb-24 sm:pb-32 pointer-events-none"
        style={{ opacity: 0 }}
      >
        {/* Brand tagline */}
        <p className="text-white/60 text-xs sm:text-sm font-montserrat-bold tracking-[0.4em] uppercase mb-3">
          N10K Caballero
        </p>

        {/* Main headline */}
        <h2 className="text-white text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-montserrat-black tracking-tight text-center leading-none mb-4">
          <span className="text-gradient-red">LIVE</span> LIMITLESS
        </h2>

        {/* Sub-line */}
        <p className="text-white/40 text-sm sm:text-base font-montserrat-semibold tracking-[0.15em] uppercase">
          Nueva Colección 2026
        </p>
      </div>

      {/* Scroll hint indicator */}
      <div
        ref={scrollHintRef}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40 text-center pointer-events-none"
        style={{ opacity: 0 }}
      >
        <div className="flex justify-center mb-2">
          <div className="w-5 h-8 border border-white/20 rounded-full flex justify-center pt-1.5">
            <div className="w-1 h-2 bg-white/50 rounded-full animate-scroll-indicator" />
          </div>
        </div>
        <p className="text-white/30 text-[10px] font-montserrat-semibold tracking-[0.3em] uppercase">
          Scroll
        </p>
      </div>
    </section>
  );
}
