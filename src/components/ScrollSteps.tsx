import { useEffect, useRef, useState } from "react";

export interface ScrollStep {
  id: number | string;
  title: string;
}

const RulerLines = ({ top = true, totalLines = 80 }: { top?: boolean; totalLines?: number }) => {
  const lines = [];
  const lineSpacing = 100 / (totalLines - 1);
  for (let i = 0; i < totalLines; i++) {
    const isFifth = i % 5 === 0;
    const isCenter = i === Math.floor(totalLines / 2);
    let height = "h-3";
    let color = "bg-white/30";
    if (isCenter) {
      height = "h-8";
      color = "bg-white";
    } else if (isFifth) {
      height = "h-4";
      color = "bg-white/70";
    }
    lines.push(
      <div
        key={i}
        className={`absolute w-px ${height} ${color} ${top ? "top-0" : "bottom-0"}`}
        style={{ left: `${i * lineSpacing}%` }}
      />,
    );
  }
  return <div className="relative w-full h-8">{lines}</div>;
};

/**
 * Scroll-driven step strip:
 * - Ruler lines top + bottom
 * - One item centered & glowing at a time
 * - The strip translates horizontally as the user scrolls through the section
 * - No clicks, no arrows, no manual movement
 */
export function ScrollSteps({ items }: { items: ScrollStep[] }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0); // 0..1

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = sectionRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        // Pinned-style progress: begin only once the wrapper's top hits the
        // top of the viewport (user has fully entered the section), and end
        // when there's exactly one viewport left of the wrapper to scroll.
        // The wrapper is tall (see JSX), so the animation plays slowly.
        const scrollable = rect.height - vh;
        if (scrollable <= 0) {
          setProgress(rect.top <= 0 ? 1 : 0);
          return;
        }
        const p = Math.min(1, Math.max(0, -rect.top / scrollable));
        setProgress(p);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const ITEM_WIDTH = 640;
  const n = items.length;
  // Continuous active position (0..n-1)
  const activePos = progress * (n - 1);
  const targetX = -activePos * ITEM_WIDTH;

  return (
    <div ref={sectionRef} className="relative w-screen left-1/2 -translate-x-1/2 select-none">
      <div className="relative w-full overflow-hidden">
        <div className="px-6 md:px-10">
          <RulerLines top totalLines={80} />
        </div>

        <div className="relative flex items-center justify-center" style={{ height: "11rem" }}>
          <div
            className="flex items-center will-change-transform"
            style={{
              transform: `translate3d(${targetX}px, 0, 0)`,
              transition: "transform 0.18s ease-out",
              paddingLeft: `calc(50% - ${ITEM_WIDTH / 2}px)`,
              paddingRight: `calc(50% - ${ITEM_WIDTH / 2}px)`,
            }}
          >
            {items.map((item, i) => {
              const dist = Math.abs(i - activePos);
              const intensity = Math.max(0, 1 - dist);
              const scale = 0.7 + intensity * 0.5; // 0.7 -> 1.2
              const opacity = 0.35 + intensity * 0.65;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-center text-center font-light tracking-tight whitespace-nowrap"
                  style={{
                    width: `${ITEM_WIDTH}px`,
                    transform: `scale(${scale})`,
                    opacity,
                    color: intensity > 0.5 ? "#ffffff" : "rgba(255,255,255,0.55)",
                    textShadow:
                      intensity > 0.05
                        ? `0 0 ${8 + intensity * 14}px rgba(245,233,106,${intensity * 0.25}), 0 0 ${16 + intensity * 30}px rgba(180,215,255,${intensity * 0.18})`
                        : "none",
                    fontSize: "clamp(1.5rem, 3vw, 3rem)",
                    transition: "transform 0.18s ease-out, opacity 0.18s ease-out, color 0.3s ease-out, text-shadow 0.3s ease-out",
                  }}
                >
                  {item.title}
                </div>
              );
            })}
          </div>

          {/* Edge fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-32 md:w-48 bg-gradient-to-r from-[#03060f] to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-32 md:w-48 bg-gradient-to-l from-[#03060f] to-transparent" />
        </div>

        <div className="px-6 md:px-10">
          <RulerLines top={false} totalLines={80} />
        </div>
      </div>

    </div>
  );
}
