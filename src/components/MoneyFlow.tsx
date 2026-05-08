import { useEffect, useState } from "react";

/**
 * Background video animation: a looping piggy/money clip that fades in as
 * the user scrolls past the hero, kept subtle so foreground content stays
 * readable.
 */
export default function MoneyFlow() {
  const [scrollVis, setScrollVis] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setScrollVis(p);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Fade in after the hero, cap at a subtle opacity so it stays in the bg.
  const opacity = Math.min(1, Math.max(0, (scrollVis - 0.05) / 0.18)) * 0.28;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ opacity, transition: "opacity 0.3s ease-out" }}
    >
      <video
        src="/piggy.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: "blur(1px) saturate(0.9)" }}
      />
      {/* Dark wash so the video reads as background, not content */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(3,6,15,0.35) 0%, rgba(3,6,15,0.75) 100%)",
        }}
      />
    </div>
  );
}
