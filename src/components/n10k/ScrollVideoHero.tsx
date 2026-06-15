'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap-init';

/**
 * ScrollVideoHero — Full-viewport section with scroll-driven video playback
 * and cinematic 3D transform + blur entrance animation.
 *
 * Scroll 0%  → translate3d(-370px, 50px, 390px) rotate3d(80,105,40,95deg) blur(20px)
 * Scroll 100% → translate3d(0,0,0)               rotate3d(0,0,0,0deg)     blur(0px)
 */
export default function ScrollVideoHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [showAfterLoader, setShowAfterLoader] = useState(false);

  // Wait for the loading screen to finish before showing
  useEffect(() => {
    const checkLoader = () => {
      const loader = document.querySelector('[aria-hidden="true"]');
      if (!loader || (loader as HTMLElement).style.display === 'none' || getComputedStyle(loader).opacity === '0') {
        setShowAfterLoader(true);
        return;
      }
      // Keep checking
      const observer = new MutationObserver(() => {
        const el = loader as HTMLElement;
        if (el.style.display === 'none' || getComputedStyle(el).opacity === '0') {
          setShowAfterLoader(true);
          observer.disconnect();
        }
      });
      observer.observe(loader, { attributes: true, attributeFilter: ['style'] });
      // Fallback timeout
      setTimeout(() => {
        setShowAfterLoader(true);
        observer.disconnect();
      }, 4500);
    };
    checkLoader();
  }, []);

  // Video readiness
  const handleVideoCanPlay = useCallback(() => {
    setIsVideoReady(true);
  }, []);

  // Main scroll-driven animation setup
  useEffect(() => {
    if (!showAfterLoader || !isVideoReady || !sectionRef.current || !videoRef.current || !wrapperRef.current) return;

    const video = videoRef.current;
    const section = sectionRef.current;
    const wrapper = wrapperRef.current;

    // Preload video frames by seeking to end and back
    video.pause();
    video.currentTime = 0;

    // GSAP ScrollTrigger: pin the section and drive video + 3D transforms
    const ctx = gsap.context(() => {
      // Pin the section for the scroll duration (3x viewport height of scroll space)
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=200%',  // 200% extra scroll = 3x viewport total
        pin: true,
        pinSpacing: true,
        scrub: 1,
        onUpdate: (self) => {
          const progress = self.progress;

          // Drive video currentTime based on scroll progress
          if (video.duration) {
            video.currentTime = progress * video.duration;
          }

          // 3D Transform interpolation
          // 0%: translate3d(-370px, 50px, 390px) rotate3d(80, 105, 40, 95deg) blur(20px)
          // 100%: translate3d(0, 0, 0) rotate3d(0, 0, 0, 0deg) blur(0px)
          const tx = -370 * (1 - progress);
          const ty = 50 * (1 - progress);
          const tz = 390 * (1 - progress);
          const rx = 80 * (1 - progress);
          const ry = 105 * (1 - progress);
          const rz = 40 * (1 - progress);
          const rAngle = 95 * (1 - progress);
          const blur = 20 * (1 - progress);

          // Scale: starts small (0.6) and grows to full (1.0)
          const scale = 0.6 + 0.4 * progress;

          // Opacity: starts at 0 and fades in
          const opacity = Math.min(1, progress * 3); // Quick fade in first third

          gsap.set(wrapper, {
            transform: `translate3d(${tx}px, ${ty}px, ${tz}px) rotate3d(${rx}, ${ry}, ${rz}, ${rAngle}deg) scale(${scale})`,
            filter: `blur(${blur}px)`,
            opacity: opacity,
            force3D: true,
          });
        },
      });

      // Overlay fade out as video settles
      if (overlayRef.current) {
        gsap.to(overlayRef.current, {
          opacity: 0,
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=60%',
            scrub: 1,
          },
        });
      }
    }, section);

    return () => ctx.revert();
  }, [showAfterLoader, isVideoReady]);

  return (
    <section
      ref={sectionRef}
      id="scroll-video-hero"
      className="relative w-full h-screen overflow-hidden bg-black"
      style={{ perspective: '1200px' }}
    >
      {/* Dark overlay that fades as video settles */}
      <div
        ref={overlayRef}
        className="absolute inset-0 z-20 pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 40%, rgba(0,0,0,0.5) 100%)',
        }}
      />

      {/* Video wrapper — receives 3D transforms */}
      <div
        ref={wrapperRef}
        className="absolute inset-0 flex items-center justify-center"
        style={{
          transform: 'translate3d(-370px, 50px, 390px) rotate3d(80, 105, 40, 95deg) scale(0.6)',
          filter: 'blur(20px)',
          opacity: 0,
          willChange: 'transform, filter, opacity',
          transformStyle: 'preserve-3d',
        }}
      >
        <video
          ref={videoRef}
          src="/video/hero-banner.mp4"
          muted
          playsInline
          preload="auto"
          onCanPlayThrough={handleVideoCanPlay}
          onLoadedData={handleVideoCanPlay}
          className="w-full h-full object-cover"
          style={{
            transform: 'scale(1.05)', // Slight scale to avoid edge gaps during 3D rotation
          }}
        />
      </div>

      {/* Bottom gradient fade into next section */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0a0a] to-transparent z-30 pointer-events-none" />

      {/* Subtle vignette */}
      <div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.6) 100%)',
        }}
      />

      {/* N10K watermark / text overlay — visible as video settles */}
      {showAfterLoader && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-40 text-center pointer-events-none">
          <p className="text-white/40 text-xs sm:text-sm font-montserrat-bold tracking-[0.3em] uppercase">
            Desliza para explorar
          </p>
          <div className="mt-2 flex justify-center">
            <div className="w-5 h-8 border border-white/20 rounded-full flex justify-center pt-1.5">
              <div className="w-1 h-2 bg-white/40 rounded-full animate-scroll-indicator" />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
