// app/components/Reveal.tsx
"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  children: React.ReactNode;
  /** animation style */
  effect?: "fade-up" | "fade-right" | "fade-in" | "scale" | "hero-pop";
  /** delay in ms for staggered items */
  delay?: number;
  /** extra className if you need */
  className?: string;
};

export default function Reveal({
  children,
  effect = "fade-up",
  delay = 0,
  className = "",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Respect reduced motion
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const t = window.setTimeout(() => setVisible(true), delay);
            obs.unobserve(entry.target);
            return () => window.clearTimeout(t);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.15 }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      className={`reveal ${effect} ${visible ? "is-visible" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
