"use client";

import { useEffect, useRef } from "react";

// Fades a block in once as it scrolls into view. Content stays visible without JavaScript or with reduced motion.
export default function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.reveal = "wait";
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.reveal = "shown"; io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
