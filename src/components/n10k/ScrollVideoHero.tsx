'use client';

import { useRef, useEffect, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap-init';

/**
 * ScrollVideoHero — Canvas-based scroll-driven video hero.
 *
 * Strategy: Pre-extract ALL video frames as ImageBitmap objects,
 * then draw them on a <canvas> based on scroll position.
 * This eliminates video seek latency entirely — frame updates
 * are pure GPU-to-GPU drawImage calls, achieving buttery smooth
 * 60fps scroll playback.
 *
 * - Fullscreen canvas with 3D entrance animation
 * - GSAP ScrollTrigger pins the section for scroll-driven progress
 * - Frame extraction happens once on load (shown via loading progress)
 * - Once extracted, scroll is instant / zero-latency
 * - Body gets class 'video-hero-active' while pinned → hides header/nav
 */

const VIDEO_SRC = '/video/hero-banner-hd.mp4';
const FRAME_RATE = 30; // Must match the re-encoded video fps
const SCROLL_DISTANCE = '+=300%'; // 300% viewport height for full playback

// Body class to signal video hero is active (hides header + floating nav)
const BODY_CLASS = 'video-hero-active';

export default function ScrollVideoHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  // State
  const [extractionProgress, setExtractionProgress] = useState(0); // 0..1
  const [framesReady, setFramesReady] = useState(false);
  const [showEntrance, setShowEntrance] = useState(false);

  // Refs for animation loop
  const framesRef = useRef<ImageBitmap[]>([]);
  const scrollProgressRef = useRef(0);
  const rafIdRef = useRef(0);
  const currentFrameRef = useRef(-1);
  const canvasReadyRef = useRef(false);

  // ── Phase 0: Load video & extract frames ──
  useEffect(() => {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.crossOrigin = 'anonymous';
    video.src = VIDEO_SRC;

    const extractFrames = async () => {
      // Wait for video to be fully loaded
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

      // Offscreen canvas for capturing frames
      const offCanvas = document.createElement('canvas');
      offCanvas.width = video.videoWidth;
      offCanvas.height = video.videoHeight;
      const offCtx = offCanvas.getContext('2d')!;

      // Extract frames by seeking through the video
      for (let i = 0; i < totalFrames; i++) {
        const time = i / FRAME_RATE;

        // Seek to frame time
        video.currentTime = time;
        await new Promise<void>((resolve) => {
          const onSeeked = () => {
            video.removeEventListener('seeked', onSeeked);
            resolve();
          };
          video.addEventListener('seeked', onSeeked, { once: true });
        });

        // Draw current video frame to offscreen canvas
        offCtx.drawImage(video, 0, 0, offCanvas.width, offCanvas.height);

        // Create ImageBitmap from canvas (GPU-backed, zero-latency draw)
        try {
          const bitmap = await createImageBitmap(offCanvas);
          frames.push(bitmap);
        } catch {
          // Fallback: store as canvas snapshot (slower but works)
          const snap = document.createElement('canvas');
          snap.width = offCanvas.width;
          snap.height = offCanvas.height;
          snap.getContext('2d')!.drawImage(offCanvas, 0, 0);
          frames.push(snap as unknown as ImageBitmap);
        }

        // Update progress
        setExtractionProgress((i + 1) / totalFrames);
      }

      framesRef.current = frames;
      setFramesReady(true);

      // Clean up — no longer need the video element
      video.src = '';
      video.load();
      offCanvas.width = 0;
      offCanvas.height = 0;
    };

    extractFrames().catch((err) => {
      console.error('[ScrollVideoHero] Frame extraction failed:', err);
    });

    return () => {
      // Dispose all ImageBitmaps
      framesRef.current.forEach((f) => {
        try { (f as ImageBitmap).close?.(); } catch { /* ok */ }
      });
      framesRef.current = [];
      video.src = '';
      video.load();
      document.body.classList.remove(BODY_CLASS);
    };
  }, []);

  // ── Phase 1: Entrance animation after frames are ready ──
  useEffect(() => {
    if (!framesReady) return;
    // Add body class to hide header and floating nav
    document.body.classList.add(BODY_CLASS);
    const timer = setTimeout(() => setShowEntrance(true), 300);
    return () => clearTimeout(timer);
  }, [framesReady]);

  // ── Phase 2: Set up canvas + ScrollTrigger ──
  useEffect(() => {
    if (!framesReady || !sectionRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const section = sectionRef.current;
    const frames = framesRef.current;

    if (frames.length === 0) return;

    // Set canvas size to match viewport
    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      // Redraw current frame after resize
      drawFrame(currentFrameRef.current >= 0 ? currentFrameRef.current : 0);
    };

    const ctx = canvas.getContext('2d', { alpha: false })!;
    // Enable image smoothing for better quality when scaling
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Draw a specific frame to the canvas
    const drawFrame = (frameIndex: number) => {
      const clampedIndex = Math.max(0, Math.min(frameIndex, frames.length - 1));
      const source = frames[clampedIndex];

      if (!source) return;

      const canvasW = canvas.width;
      const canvasH = canvas.height;
      const sourceW = (source as ImageBitmap).width || (source as HTMLCanvasElement).width;
      const sourceH = (source as ImageBitmap).height || (source as HTMLCanvasElement).height;

      // Calculate "object-fit: cover" dimensions
      const sourceAspect = sourceW / sourceH;
      const canvasAspect = canvasW / canvasH;

      let drawW: number, drawH: number, drawX: number, drawY: number;

      if (sourceAspect > canvasAspect) {
        // Source is wider — fit height, crop sides
        drawH = canvasH;
        drawW = canvasH * sourceAspect;
        drawX = (canvasW - drawW) / 2;
        drawY = 0;
      } else {
        // Source is taller — fit width, crop top/bottom
        drawW = canvasW;
        drawH = canvasW / sourceAspect;
        drawX = 0;
        drawY = (canvasH - drawH) / 2;
      }

      ctx.clearRect(0, 0, canvasW, canvasH);
      ctx.drawImage(source, drawX, drawY, drawW, drawH);

      currentFrameRef.current = clampedIndex;
    };

    // Initial draw
    resizeCanvas();
    drawFrame(0);
    canvasReadyRef.current = true;

    // RAF loop: draw frame based on scroll progress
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

    // GSAP ScrollTrigger: pin + progress + body class management
    const gsapCtx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: SCROLL_DISTANCE,
        pin: true,
        pinSpacing: true,
        scrub: 0.1,
        onEnter: () => {
          // Entering the video hero zone — hide header & nav
          document.body.classList.add(BODY_CLASS);
        },
        onLeave: () => {
          // Scrolled past the video hero — show header & nav
          document.body.classList.remove(BODY_CLASS);
        },
        onEnterBack: () => {
          // Scrolled back into the video hero zone — hide header & nav
          document.body.classList.add(BODY_CLASS);
        },
        onLeaveBack: () => {
          // Scrolled back before the video hero — show header & nav
          // But we want to keep hidden when at the very top since the hero IS at the top
          // Only show if user scrolls above the hero start (shouldn't happen since hero is at top)
          document.body.classList.remove(BODY_CLASS);
        },
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, section);

    // Handle resize
    window.addEventListener('resize', resizeCanvas);

    return () => {
      gsapCtx.revert();
      cancelAnimationFrame(rafIdRef.current);
      window.removeEventListener('resize', resizeCanvas);
      canvasReadyRef.current = false;
      document.body.classList.remove(BODY_CLASS);
    };
  }, [framesReady]);

  return (
    <section
      ref={sectionRef}
      id="scroll-video-hero"
      className="relative w-full h-screen overflow-hidden bg-black"
    >
      {/* Loading overlay while extracting frames */}
      {!framesReady && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black">
          {/* N10K Logo / Loading text */}
          <div className="mb-6">
            <span className="text-2xl font-bold tracking-[0.3em] text-white/90 font-[var(--font-montserrat)]">
              N10K
            </span>
          </div>
          {/* Progress bar */}
          <div className="w-48 h-[2px] bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#E30613] rounded-full transition-all duration-200 ease-out"
              style={{ width: `${Math.round(extractionProgress * 100)}%` }}
            />
          </div>
          {/* Progress text */}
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

      {/* Subtle vignette overlay for cinematic feel */}
      {framesReady && (
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.4) 100%)',
          }}
        />
      )}

      {/* Scroll hint — fades out on scroll */}
      {framesReady && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 animate-scroll-hint">
          <span className="text-[10px] tracking-[0.25em] uppercase text-white/40">
            Scroll
          </span>
          <div className="w-[1px] h-8 bg-gradient-to-b from-white/30 to-transparent relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-3 bg-white/60 animate-scroll-line" />
          </div>
        </div>
      )}
    </section>
  );
}
