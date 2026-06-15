'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap-init';

/**
 * ScrollVideoHero — Pure fullscreen video with scroll-driven playback.
 *
 * - Video fills ENTIRE screen, no text, no overlays, no UI
 * - Cinematic 3D entrance animation after loading screen
 * - Scroll drives video frame-by-frame (forward/back) via RAF at 60fps
 * - When video reaches the end, the rest of the page appears naturally
 * - No banners, no text, no scroll indicators — just the video
 */
export default function ScrollVideoHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoWrapRef = useRef<HTMLDivElement>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [showEntrance, setShowEntrance] = useState(false);
  const rafIdRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const videoReadyRef = useRef(false);

  // Video readiness — called from event handlers only
  const handleVideoReady = useCallback(() => {
    if (!videoReadyRef.current) {
      videoReadyRef.current = true;
      setIsVideoReady(true);
    }
  }, []);

  // Phase 1: Entrance animation
  useEffect(() => {
    if (!isVideoReady) return;
    const timer = setTimeout(() => setShowEntrance(true), 200);
    return () => clearTimeout(timer);
  }, [isVideoReady]);

  // Phase 2: Scroll-driven video playback
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Handle cached video
    if (video.readyState >= 3 && !videoReadyRef.current) {
      queueMicrotask(() => handleVideoReady());
    }

    if (!isVideoReady || !sectionRef.current) return;

    const section = sectionRef.current;

    video.pause();
    video.currentTime = 0;

    // RAF loop: smooth 60fps scroll-driven seek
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

    // GSAP ScrollTrigger: pin + progress
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=300%', // 300% of viewport height for full video playback
        pin: true,
        pinSpacing: true,
        scrub: 0.3, // Very responsive scrub for fluid feel
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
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
      {/* Pure video — no overlays, no text */}
      <div
        ref={videoWrapRef}
        className={`absolute inset-0 will-change-transform ${showEntrance ? 'hero-video-entered' : 'hero-video-hidden'}`}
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
    </section>
  );
}
