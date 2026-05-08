import { useEffect, useRef, useState } from "react";

/**
 * ScrollReveal — progressively brightens each word as the element scrolls
 * through the viewport. Inspired by Apple-style scroll-driven text reveals.
 */
export default function ScrollReveal({
  children,
  className = "",
  baseOpacity = 0.15,
}: {
  children: string;
  className?: string;
  baseOpacity?: number;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setProgress(1);
      return;
    }
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        // Start when top reaches 85% of viewport, end when bottom reaches 30%.
        const start = vh * 0.85;
        const end = vh * 0.3;
        const p = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
        setProgress(p);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  const words = children.split(" ");
  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => {
        // Each word's reveal threshold is staggered across total progress.
        const wordProgress = Math.min(
          1,
          Math.max(0, progress * words.length - i),
        );
        const opacity = baseOpacity + (1 - baseOpacity) * wordProgress;
        return (
          <span
            key={i}
            style={{
              opacity,
              transition: "opacity 0.2s linear",
              display: "inline-block",
              marginRight: "0.25em",
            }}
          >
            {word}
          </span>
        );
      })}
    </p>
  );
}
