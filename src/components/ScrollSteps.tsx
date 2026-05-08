import { useEffect, useRef, useState } from "react";

export interface ScrollStep {
  id: number | string;
  title: string;
}

const RulerLines = ({ top = true, totalLines = 100 }: { top?: boolean; totalLines?: number }) => {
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
  return <div className="relative w-full h-8 px-4">{lines}</div>;
};

/**
 * Scroll-driven, auto-advancing step strip.
 * - Pinned (sticky) while the user scrolls through it.
 * - Active step is centered, scaled up, and glows.
 * - No manual controls — progress maps directly from scroll position.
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

  const ITEM_WIDTH = 500;
  const GAP = 100;
  const STEP = ITEM_WIDTH + GAP;
  const n = items.length;

  // Hold first/last for ~12% on each end so the entrance/exit feel grounded.
  const eased = Math.min(1, Math.max(0, (progress - 0.12) / 0.76));
  const activePos = eased * (n - 1);
  const targetX = -activePos * STEP;

  // Wrapper height controls scroll-speed. ~75vh per step keeps it slow but
  // not endless, and avoids the giant blank gap from before.
  const wrapperHeight = `${100 + n * 75}vh`;

  return (
    <div
      ref={sectionRef}
      className="relative w-screen left-1/2 -translate-x-1/2 select-none"
      style={{ height: wrapperHeight }}
    >
      <div className="sticky top-0 h-screen flex items-center">
        <div className="relative w-full">
          <div className="flex items-center justify-center">
            <RulerLines top totalLines={100} />
          </div>

          <div className="relative flex items-center justify-center w-full overflow-hidden" style={{ height: "14rem" }}>
            <div
              className="flex items-center will-change-transform"
              style={{
                gap: `${GAP}px`,
                transform: `translate3d(${targetX}px, 0, 0)`,
                transition: "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
                paddingLeft: `calc(50% - ${ITEM_WIDTH / 2}px)`,
                paddingRight: `calc(50% - ${ITEM_WIDTH / 2}px)`,
              }}
            >
              {items.map((item, i) => {
                const dist = Math.abs(i - activePos);
                const intensity = Math.max(0, 1 - dist);
                const e = Math.pow(intensity, 1.3);
                const scale = 0.6 + e * 0.55; // 0.6 -> 1.15
                const opacity = 0.2 + e * 0.8;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-center text-center font-light tracking-tight whitespace-nowrap"
                    style={{
                      width: `${ITEM_WIDTH}px`,
                      transform: `scale(${scale})`,
                      opacity,
                      color: e > 0.5 ? "#ffffff" : "rgba(255,255,255,0.55)",
                      textShadow:
                        e > 0.05
                          ? `0 0 ${10 + e * 28}px rgba(245,233,106,${e * 0.55}), 0 0 ${24 + e * 55}px rgba(180,215,255,${e * 0.4}), 0 0 ${50 + e * 80}px rgba(245,233,106,${e * 0.22})`
                          : "none",
                      fontSize: "clamp(1.75rem, 3.6vw, 3.5rem)",
                      transition:
                        "transform 0.5s cubic-bezier(0.22,1,0.36,1), opacity 0.5s ease-out, color 0.4s ease-out, text-shadow 0.4s ease-out",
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

          <div className="flex items-center justify-center">
            <RulerLines top={false} totalLines={100} />
          </div>

          {/* Progress indicator */}
          <div className="flex items-center justify-center gap-2 mt-10 text-xs font-mono text-white/50 tracking-widest">
            <span className="text-white">{Math.min(n, Math.floor(activePos) + 1)}</span>
            <span className="text-white/30">/</span>
            <span>{n}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
