import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Rewind, FastForward } from "lucide-react";

export interface CarouselItem {
  id: number | string;
  title: string;
}

type InternalItem = CarouselItem & { originalIndex: number };

const createInfiniteItems = (originalItems: CarouselItem[]): InternalItem[] => {
  const items: InternalItem[] = [];
  for (let i = 0; i < 3; i++) {
    originalItems.forEach((item, index) => {
      items.push({
        ...item,
        id: `${i}-${item.id}`,
        originalIndex: index,
      });
    });
  }
  return items;
};

const RulerLines = ({
  top = true,
  totalLines = 100,
}: {
  top?: boolean;
  totalLines?: number;
}) => {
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

export function RulerCarousel({
  originalItems,
}: {
  originalItems: CarouselItem[];
}) {
  const infiniteItems = createInfiniteItems(originalItems);
  const itemsPerSet = originalItems.length;

  const [activeIndex, setActiveIndex] = useState(itemsPerSet);
  const [isResetting, setIsResetting] = useState(false);
  const previousIndexRef = useRef(itemsPerSet);

  const handleItemClick = (newIndex: number) => {
    if (isResetting) return;
    const targetOriginalIndex = newIndex % itemsPerSet;
    const possibleIndices = [
      targetOriginalIndex,
      targetOriginalIndex + itemsPerSet,
      targetOriginalIndex + itemsPerSet * 2,
    ];
    let closestIndex = possibleIndices[0];
    let smallestDistance = Math.abs(possibleIndices[0] - activeIndex);
    for (const index of possibleIndices) {
      const distance = Math.abs(index - activeIndex);
      if (distance < smallestDistance) {
        smallestDistance = distance;
        closestIndex = index;
      }
    }
    previousIndexRef.current = activeIndex;
    setActiveIndex(closestIndex);
  };

  const handlePrevious = () => {
    if (isResetting) return;
    setActiveIndex((prev) => prev - 1);
  };

  const handleNext = () => {
    if (isResetting) return;
    setActiveIndex((prev) => prev + 1);
  };

  useEffect(() => {
    if (isResetting) return;
    if (activeIndex < itemsPerSet) {
      setIsResetting(true);
      setTimeout(() => {
        setActiveIndex(activeIndex + itemsPerSet);
        setIsResetting(false);
      }, 0);
    } else if (activeIndex >= itemsPerSet * 2) {
      setIsResetting(true);
      setTimeout(() => {
        setActiveIndex(activeIndex - itemsPerSet);
        setIsResetting(false);
      }, 0);
    }
  }, [activeIndex, itemsPerSet, isResetting]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isResetting) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setActiveIndex((prev) => prev - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setActiveIndex((prev) => prev + 1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isResetting]);

  const ITEM_WIDTH = 400;
  const targetX = -activeIndex * ITEM_WIDTH;

  const currentPage = (activeIndex % itemsPerSet) + 1;
  const totalPages = itemsPerSet;

  return (
    <div className="w-full select-none">
      <div className="relative w-full overflow-hidden">
        <div className="px-6 md:px-10">
          <RulerLines top totalLines={60} />
        </div>

        <div
          className="relative flex items-center justify-center"
          style={{ height: "10rem" }}
        >
          <motion.div
            className="flex items-center"
            animate={{ x: targetX }}
            transition={
              isResetting
                ? { duration: 0 }
                : { type: "spring", stiffness: 260, damping: 30 }
            }
            style={{
              paddingLeft: `calc(50% - ${ITEM_WIDTH / 2}px)`,
              paddingRight: `calc(50% - ${ITEM_WIDTH / 2}px)`,
            }}
          >
            {infiniteItems.map((item, index) => {
              const isActive = index === activeIndex;
              return (
                <motion.div
                  key={item.id}
                  onClick={() => handleItemClick(index)}
                  className={`text-3xl md:text-5xl font-light tracking-tight whitespace-nowrap cursor-pointer flex items-center justify-center text-center px-4 ${
                    isActive ? "text-white" : "text-white/40 hover:text-white/70"
                  }`}
                  animate={{
                    scale: isActive ? 1 : 0.7,
                    opacity: isActive ? 1 : 0.45,
                  }}
                  transition={
                    isResetting
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 400, damping: 25 }
                  }
                  style={{ width: `${ITEM_WIDTH}px` }}
                >
                  {item.title}
                </motion.div>
              );
            })}
          </motion.div>

          {/* Edge fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#03060f] to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#03060f] to-transparent" />
        </div>

        <div className="px-6 md:px-10">
          <RulerLines top={false} totalLines={60} />
        </div>
      </div>

      <div className="mt-8 flex items-center justify-center gap-8">
        <button
          type="button"
          onClick={handlePrevious}
          aria-label="Previous"
          className="w-11 h-11 rounded-xl border border-white/15 text-white/70 hover:text-white hover:border-white/40 transition flex items-center justify-center"
        >
          <Rewind className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1 font-mono text-sm text-white/70 tabular-nums">
          <span className="text-white text-lg">{String(currentPage).padStart(2, "0")}</span>
          <span className="text-white/30">/</span>
          <span className="text-white/50">{String(totalPages).padStart(2, "0")}</span>
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next"
          className="w-11 h-11 rounded-xl border border-white/15 text-white/70 hover:text-white hover:border-white/40 transition flex items-center justify-center"
        >
          <FastForward className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
