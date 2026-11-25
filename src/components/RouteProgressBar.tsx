import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * RouteProgressBar:
 * A sleek 2.5px #345348 progress line along the very top of the viewport
 * that glides across whenever switching routes, giving a silky, responsive feel.
 */
export const RouteProgressBar: React.FC = () => {
  const location = useLocation();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    // Avoid animating on initial page hydration
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Start progress
    setVisible(true);
    setProgress(20);

    const timer1 = setTimeout(() => {
      setProgress(65);
    }, 80);

    const timer2 = setTimeout(() => {
      setProgress(100);
    }, 220);

    const timer3 = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 420);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [location.pathname, location.search]);

  if (!visible && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2.5px] z-[9999] pointer-events-none overflow-hidden bg-transparent"
    >
      <div
        className="h-full bg-[#345348] transition-all ease-out shadow-[0_0_8px_rgba(52,83,72,0.4)]"
        style={{
          width: `${progress}%`,
          transitionDuration: progress === 100 ? '160ms' : '220ms',
          opacity: visible ? 1 : 0,
        }}
      />
    </div>
  );
};

export default RouteProgressBar;
