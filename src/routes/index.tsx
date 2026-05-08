import { useState, useRef, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import AuditForm from "@/components/AuditForm";
import ScrollReveal from "@/components/ScrollReveal";
import { ScrollSteps } from "@/components/ScrollSteps";
import ResultsView from "@/components/ResultsView";
import type { AuditResult } from "@/types/audit";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ledger — AI Spend Audit. Find waste in your stack in 90s." },
      { name: "description", content: "Free deterministic audit of your AI tool subscriptions. Cursor, Copilot, ChatGPT, Claude and more. See exact monthly savings." },
      { property: "og:title", content: "Ledger · AI Spend Audit" },
      { property: "og:description", content: "Find waste in your AI stack in 90 seconds. Free, deterministic, citation-backed." },
    ],
  }),
  component: Index,
});

function Index() {
  const [result, setResult] = useState<AuditResult | null>(null);
  
  const aboutRef = useRef<HTMLElement>(null);
  const howRef = useRef<HTMLElement>(null);
  const [aboutShift, setAboutShift] = useState(0);
  const [howShift, setHowShift] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const vh = window.innerHeight;
        const el = aboutRef.current;
        if (el) {
          const rect = el.getBoundingClientRect();
          const p = Math.min(1, Math.max(0, 1 - (rect.top + rect.height * 0.2) / vh));
          setAboutShift(p);
        }
        const el2 = howRef.current;
        if (el2) {
          const rect = el2.getBoundingClientRect();
          const p = Math.min(1, Math.max(0, 1 - (rect.top + rect.height * 0.3) / vh));
          setHowShift(p);
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [result]);

  if (result) {
    return <ResultsView result={result} onReset={() => setResult(null)} />;
  }

  const scrollToForm = () => document.getElementById("audit")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="relative min-h-screen text-white overflow-x-hidden bg-[#03060f]">
      {/* Top chrome — sticky over the page */}
      <header className="fixed top-0 inset-x-0 z-30 flex items-center justify-between gap-2 px-4 md:px-10 py-4 backdrop-blur-md bg-[#03060f]/60 border-b border-white/[0.04]">
        <button
          type="button"
          onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}
          className="text-xs font-mono text-white/70 hover:text-white tracking-wider"
        >
          → About
        </button>
        <div className="text-xs font-mono tracking-[0.5em] text-white/90 uppercase">Ledger</div>
        <button
          onClick={scrollToForm}
          className="text-xs font-mono px-3 py-1.5 rounded-md bg-white text-black tracking-wider hover:bg-white/90 transition"
        >
          Run Audit
        </button>
      </header>

      {/* HERO */}
      <section className="lucien-bg relative min-h-screen flex flex-col items-center justify-center px-6 text-center overflow-hidden">
        <h1 className="relative z-10 text-5xl md:text-7xl lg:text-[6.5rem] font-light text-white tracking-tight leading-[1.05] text-glow max-w-5xl">
          The audit layer<br />for your AI stack
        </h1>
        <p className="relative z-10 mt-8 text-base md:text-lg text-white/60 font-light max-w-xl leading-relaxed">
          Deterministic. Citation-backed. Every dollar of waste, named and sourced.
        </p>

        {/* Bottom dock */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 p-2 rounded-2xl bg-black/70 backdrop-blur-md border border-white/10 shadow-2xl max-w-[calc(100vw-2rem)]">
          <div className="hidden sm:flex w-11 h-11 items-center justify-center rounded-xl bg-white/5 border border-white/10 shrink-0">
            <span className="text-lg font-bold tracking-tighter">L.</span>
          </div>
          <DockButton label="Stack" active onClick={scrollToForm} />
          <DockButton
            label="How"
            fullLabel="How it works"
            onClick={() => document.getElementById("how")?.scrollIntoView({ behavior: "smooth" })}
          />
          <DockButton
            label="Pricing"
            onClick={() => document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" })}
          />
          <button
            type="button"
            onClick={scrollToForm}
            className="ml-1 px-4 sm:px-5 h-11 rounded-xl bg-[#f5e96a] hover:bg-[#f0e145] text-black text-sm font-medium transition shrink-0 whitespace-nowrap"
          >
            Start Audit
          </button>
        </div>
      </section>

      {/* ABOUT */}
      <section
        ref={aboutRef}
        id="about"
        className="relative pt-40 pb-32 px-6"
        style={{
          transform: isDesktop && !reducedMotion ? `translateX(${aboutShift * 18}px)` : "none",
          transition: "transform 0.15s ease-out",
        }}
      >
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <p className="text-[11px] font-mono text-white/50 uppercase tracking-[0.3em] mb-4">→ About</p>
            <h2 className="text-4xl md:text-5xl font-light tracking-tight text-glow leading-[1.05]">
              What is Ledger?
            </h2>
          </div>
          <div className="md:col-span-2 space-y-6 text-white/80 font-light text-lg leading-relaxed">
            <ScrollReveal>
              {`Ledger is a free, deterministic audit layer for the AI tools your team already pays for — Cursor, Copilot, ChatGPT, Claude, Perplexity, and the rest of the stack.`}
            </ScrollReveal>
            <ScrollReveal>
              {`You enter your plans and seat counts. We run a citation-backed rules engine against published vendor pricing and surface every dollar of waste: over-provisioned seats, redundant subscriptions, missed annual discounts, and credit-bundle opportunities.`}
            </ScrollReveal>
            <ScrollReveal>
              {`No signup. No data leaves your browser. No fluffy "AI insights" — just receipts you can hand to finance.`}
            </ScrollReveal>
            <div className="pt-4 grid grid-cols-3 gap-6 text-sm font-mono">
              <div><p className="text-[#f5e96a] text-2xl font-light">90s</p><p className="text-white/40 text-[11px] uppercase tracking-widest mt-1">Audit time</p></div>
              <div><p className="text-[#f5e96a] text-2xl font-light">14</p><p className="text-white/40 text-[11px] uppercase tracking-widest mt-1">Vendors</p></div>
              <div><p className="text-[#f5e96a] text-2xl font-light">$0</p><p className="text-white/40 text-[11px] uppercase tracking-widest mt-1">Cost to you</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        ref={howRef}
        id="how"
        className="relative py-32 px-6"
        style={{
          transform: isDesktop && !reducedMotion ? `translateX(-${howShift * 18}px)` : "none",
          transition: "transform 0.15s ease-out",
        }}
      >
        <div className="max-w-5xl mx-auto">
          <p className="text-[11px] font-mono text-white/50 uppercase tracking-[0.3em] mb-4">→ How it works</p>
          <h2 className="text-4xl md:text-5xl font-light tracking-tight max-w-2xl text-glow">
            Three steps. No signup. Math you can audit.
          </h2>

        </div>

        <div className="mt-16">
          <ScrollSteps
            items={[
              { id: 1, title: "01 · Map your stack" },
              { id: 2, title: "02 · Run the engine" },
              { id: 3, title: "03 · See the receipts" },
              { id: 4, title: "04 · Hand it to finance" },
            ]}
          />
        </div>
      </section>

      {/* FORM SECTION — the main event */}
      <section
        id="audit"
        className="relative py-40 px-6 overflow-hidden"
      >
        {/* Clean cool ambient — subtle blue wash, no purples */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 90% 70% at 50% 50%, rgba(125,180,255,0.10) 0%, rgba(80,140,230,0.05) 40%, transparent 75%)",
          }}
        />
        <div className="relative max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-[11px] font-mono text-white/50 uppercase tracking-[0.3em] mb-3">
              → The audit
            </p>
            <h2
              className="font-light tracking-tight leading-[1] text-white"
              style={{ fontSize: "clamp(2.25rem, 5.5vw, 4rem)" }}
            >
              Map your stack.
            </h2>
          </div>

          <div className="relative">
            {/* Soft halo behind the card — much subtler */}
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-6 rounded-[3rem]"
              style={{
                background:
                  "radial-gradient(ellipse 60% 65% at 50% 50%, rgba(255,255,255,0.06) 0%, rgba(140,190,255,0.08) 40%, transparent 75%)",
                filter: "blur(30px)",
              }}
            />
            <div
              className="relative rounded-3xl border border-white/15 bg-[#060a14]/90 p-8 md:p-14 backdrop-blur-xl"
              style={{
                boxShadow:
                  "0 0 0 1px rgba(255,255,255,0.03), 0 20px 60px -25px rgba(120,170,255,0.25)",
              }}
            >
              <AuditForm onComplete={setResult} />
            </div>
          </div>
        </div>
      </section>


      {/* PRICING / TRUST */}
      <section id="pricing" className="relative py-32 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-[11px] font-mono text-white/50 uppercase tracking-[0.3em] mb-4">→ Pricing</p>
          <h2 className="text-4xl md:text-5xl font-light tracking-tight text-glow">
            Free. Forever. No catch.
          </h2>
          <p className="mt-6 text-white/50 font-light max-w-xl mx-auto">
            The audit is free because we make our money when teams switch to bulk-purchased credits. You only pay if it saves you money.
          </p>

          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { n: "$0", l: "To run the audit" },
              { n: "14", l: "Tools in catalogue" },
              { n: "100%", l: "Deterministic math" },
              { n: "May '26", l: "Last verified" },
            ].map((s) => (
              <div key={s.l} className="p-6 rounded-2xl border border-white/10 bg-white/[0.02]">
                <p className="text-3xl font-light text-[#f5e96a] tabular-nums">{s.n}</p>
                <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mt-2">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        className="relative overflow-hidden pt-24 px-6"
        style={{
          background:
            "radial-gradient(ellipse 90% 60% at 50% 100%, oklch(0.62 0.18 255 / 0.55) 0%, transparent 60%), radial-gradient(ellipse 120% 80% at 50% 130%, oklch(0.45 0.16 260 / 0.45) 0%, transparent 70%), linear-gradient(to bottom, transparent 0%, #03060f 30%)",
        }}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-12 relative z-10">
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-light tracking-wide text-white/70">
            <a href="#about" className="hover:text-white transition">→ About</a>
            <a href="#audit" className="hover:text-white transition">→ Contact</a>
            <a href="#" className="hover:text-white transition">→ Terms and Conditions</a>
            <a href="#" className="hover:text-white transition">→ Privacy Policy</a>
          </div>
          <p className="text-xs font-light tracking-wide text-white/60">
            © 2026 Ledger, Inc. All rights reserved.
          </p>
        </div>

        <div className="relative z-10 pb-3 md:pb-5">
          <h2
            className="text-white leading-[0.85] text-center select-none uppercase pb-[10px]"
            style={{
              fontSize: "clamp(5rem, 28vw, 28rem)",
              fontFamily: "'Anton', 'Inter Tight', sans-serif",
              fontWeight: 400,
              letterSpacing: "0.01em",
            }}
          >
            LEDGER
          </h2>
        </div>

        {/* Subtle bottom fade — smooths the page edge */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 z-20"
          style={{
            background:
              "linear-gradient(to bottom, transparent 0%, rgba(3,6,15,0.6) 60%, #03060f 100%)",
          }}
        />
      </footer>
    </div>
  );
}

function DockButton({
  label,
  fullLabel,
  active = false,
  onClick,
}: {
  label: string;
  fullLabel?: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 sm:px-4 h-11 rounded-xl text-sm font-light transition whitespace-nowrap shrink-0 ${
        active
          ? "border border-[#f5e96a]/60 text-[#f5e96a]"
          : "text-white/70 hover:text-white hover:bg-white/5"
      }`}
    >
      <span className="sm:hidden">{label}</span>
      <span className="hidden sm:inline">{fullLabel ?? label}</span>
    </button>
  );
}
