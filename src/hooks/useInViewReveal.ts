import { useEffect, useRef, useState } from 'react';

export interface UseInViewRevealOptions {
  threshold?: number;
  once?: boolean;
  rootMargin?: string;
}

/**
 * useInViewReveal:
 * Lightweight IntersectionObserver hook for scroll-triggered staggered reveals.
 * Automatically respects prefers-reduced-motion.
 */
export function useInViewReveal<T extends HTMLElement = HTMLDivElement>(
  options: UseInViewRevealOptions = {}
) {
  const { threshold = 0.12, once = true, rootMargin = '0px' } = options;
  const [isInView, setIsInView] = useState(false);
  const ref = useRef<T | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Respect prefers-reduced-motion immediately
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsInView(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          if (once) {
            observer.disconnect();
          }
        } else if (!once) {
          setIsInView(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [threshold, once, rootMargin]);

  /**
   * Helper to generate GPU-accelerated stagger styles per item.
   */
  const getStaggerStyle = (index: number = 0, staggerMs: number = 45): React.CSSProperties => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return {};
    }
    return {
      opacity: isInView ? 1 : 0,
      transform: isInView ? 'translateY(0px)' : 'translateY(16px)',
      transition: `opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1) ${index * staggerMs}ms, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1) ${index * staggerMs}ms`,
    };
  };

  return { ref, isInView, getStaggerStyle };
}

export default useInViewReveal;
