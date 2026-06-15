'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

/**
 * Hook to detect when an element enters the viewport using IntersectionObserver.
 * Accepts an external ref so you can share it with other hooks/logic.
 * Returns a boolean indicating visibility.
 */
export function useScrollVisibleWithRef<T extends HTMLElement = HTMLDivElement>(
  externalRef: React.RefObject<T | null>,
  threshold = 0.15,
  rootMargin = '0px 0px -50px 0px'
) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = externalRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el); // Only trigger once
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [externalRef, threshold, rootMargin]);

  return isVisible;
}

/**
 * Hook to add staggered animation delays to children elements.
 * Call this after the parent becomes visible, then set animation-delay on each child.
 */
export function useStaggerChildren(
  parentRef: React.RefObject<HTMLElement | null>,
  isVisible: boolean,
  selector: string,
  baseDelay = 0.1
) {
  useEffect(() => {
    if (!isVisible || !parentRef.current) return;

    const children = parentRef.current.querySelectorAll(selector);
    children.forEach((child, i) => {
      (child as HTMLElement).style.animationDelay = `${i * baseDelay}s`;
    });
  }, [isVisible, parentRef, selector, baseDelay]);
}
