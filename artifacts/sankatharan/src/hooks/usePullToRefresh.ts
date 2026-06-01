import { useEffect, useRef, useState } from "react";

interface Options {
  onRefresh: () => void;
  threshold?: number;
  enabled?: boolean;
}

export function usePullToRefresh({ onRefresh, threshold = 72, enabled = true }: Options) {
  const [pullY, setPullY]         = useState(0);
  const [triggered, setTriggered] = useState(false);
  const startY   = useRef(0);
  const active   = useRef(false);
  const pullYRef = useRef(0); // ref for stale-closure-safe reads in event handlers

  useEffect(() => {
    if (!enabled) return;

    function onStart(e: TouchEvent) {
      if (window.scrollY <= 0) {
        startY.current  = e.touches[0].clientY;
        active.current  = true;
        pullYRef.current = 0;
        setTriggered(false);
      }
    }

    function onMove(e: TouchEvent) {
      if (!active.current) return;
      const dy = e.touches[0].clientY - startY.current;
      if (dy <= 0) { active.current = false; setPullY(0); pullYRef.current = 0; return; }
      // Rubber-band damping: sqrt makes it feel springy
      const damped = Math.min(Math.sqrt(dy) * 6, threshold * 1.5);
      pullYRef.current = damped;
      setPullY(damped);
    }

    function onEnd() {
      if (!active.current) return;
      active.current = false;
      if (pullYRef.current >= threshold) {
        setTriggered(true);
        onRefresh();
      }
      pullYRef.current = 0;
      setPullY(0);
    }

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove",  onMove,  { passive: true });
    window.addEventListener("touchend",   onEnd,   { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove",  onMove);
      window.removeEventListener("touchend",   onEnd);
    };
  }, [enabled, onRefresh, threshold]);

  const progress = Math.min(pullY / threshold, 1);
  return { pullY, progress, triggered };
}
