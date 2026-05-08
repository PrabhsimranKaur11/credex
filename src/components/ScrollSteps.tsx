import { useEffect, useState } from "react";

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

const StepPreview = ({ item, side }: { item: ScrollStep; side: "left" | "right" }) => (
  <div
    className={`absolute top-1/2 hidden -translate-y-1/2 text-center text-2xl font-light text-white/[0.13] md:block ${
      side === "left" ? "left-8" : "right-8"
    }`}
  >
    {item.title}
  </div>
);

export function ScrollSteps({ items }: { items: ScrollStep[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const n = items.length;

  useEffect(() => {
    if (n <= 1) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % n);
    }, 2200);

    return () => window.clearInterval(timer);
  }, [n]);

  const activeItem = items[activeIndex];
  const previousItem = items[(activeIndex - 1 + n) % n];
  const nextItem = items[(activeIndex + 1) % n];

  return (
    <div className="relative w-screen left-1/2 -translate-x-1/2 select-none overflow-hidden py-4 md:py-6">
      <div className="relative flex min-h-[18rem] md:min-h-[21rem] items-center">
        <div className="relative w-full">
          <div className="flex items-center justify-center">
            <RulerLines top totalLines={100} />
          </div>

          <div className="relative flex h-44 md:h-52 items-center justify-center overflow-hidden">
            <StepPreview key={`prev-${previousItem.id}`} item={previousItem} side="left" />
            <div
              key={activeItem.id}
              className="absolute left-1/2 top-1/2 z-10 flex w-[min(88vw,760px)] -translate-x-1/2 -translate-y-1/2 animate-enter items-center justify-center text-center font-light leading-none text-white will-change-transform"
              style={{
                fontSize: "clamp(2.1rem, 5.1vw, 4.65rem)",
                textShadow:
                  "0 0 24px rgba(245,233,106,0.72), 0 0 64px rgba(180,215,255,0.42), 0 0 110px rgba(245,233,106,0.25)",
              }}
            >
              {activeItem.title}
            </div>
            <StepPreview key={`next-${nextItem.id}`} item={nextItem} side="right" />

            {/* Edge fades */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-32 md:w-48 bg-gradient-to-r from-[#03060f] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-32 md:w-48 bg-gradient-to-l from-[#03060f] to-transparent" />
          </div>

          <div className="flex items-center justify-center">
            <RulerLines top={false} totalLines={100} />
          </div>

          {/* Progress indicator */}
          <div className="flex items-center justify-center gap-2 mt-8 text-xs font-mono text-white/50 tracking-widest">
            <span className="text-white">{activeIndex + 1}</span>
            <span className="text-white/30">/</span>
            <span>{n}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
