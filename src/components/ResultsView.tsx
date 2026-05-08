import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { AuditResult, ToolAuditRow, AuditInsight } from "@/types/audit";

function fmt(usd: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(usd);
}

function planLabel(plan: string): string {
  return plan.charAt(0).toUpperCase() + plan.slice(1);
}

const INSIGHT_COLORS: Record<string, string> = {
  over_provisioning: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  consolidation: "bg-blue-500/10 text-blue-400 border-blue-500/30",
  redundancy: "bg-red-500/10 text-red-400 border-red-500/30",
  credit_opportunity: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  upgrade_saves: "bg-purple-500/10 text-purple-400 border-purple-500/30",
};

const INSIGHT_LABELS: Record<string, string> = {
  over_provisioning: "Over-Provisioned",
  consolidation: "Consolidation",
  redundancy: "Redundant",
  credit_opportunity: "Credit Opportunity",
  upgrade_saves: "Upgrade Saves",
};

function SavingsBadge({ tier }: { tier: "high" | "medium" | "low" }) {
  const config = {
    high: { label: "High Impact", cls: "bg-red-500/20 text-red-300 border-red-500/40" },
    medium: { label: "Medium Impact", cls: "bg-amber-500/20 text-amber-300 border-amber-500/40" },
    low: { label: "Low Impact", cls: "bg-slate-500/20 text-slate-300 border-slate-500/40" },
  }[tier];
  return (
    <span className={`text-xs font-mono font-semibold px-3 py-1.5 rounded-full border uppercase tracking-widest ${config.cls}`}>
      ● {config.label}
    </span>
  );
}

function ResultsHero({ result }: { result: AuditResult }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0a0f1e] via-[#0d1730] to-[#081428] p-8 md:p-12">
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(#00ff8844 1px, transparent 1px), linear-gradient(90deg, #00ff8844 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="relative z-10">
        <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
          <div>
            <p className="text-xs font-mono tracking-[0.3em] text-emerald-400/70 uppercase mb-1">
              AI Spend Audit
            </p>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {result.totalMonthlySavingsUsd > 0 ? "Your Stack is Bleeding Money" : "Your Stack is Lean"}
            </h1>
          </div>
          <SavingsBadge tier={result.savingsTier} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div>
            <p className="text-sm text-slate-400 font-mono mb-2 uppercase tracking-widest">Monthly Savings</p>
            <p className="text-6xl md:text-7xl font-black text-emerald-400 tabular-nums leading-none tracking-tighter">
              {fmt(result.totalMonthlySavingsUsd)}
            </p>
            <p className="text-slate-500 text-sm mt-2 font-mono">per month</p>
          </div>
          <div>
            <p className="text-sm text-slate-400 font-mono mb-2 uppercase tracking-widest">Annual Savings</p>
            <p className="text-6xl md:text-7xl font-black text-white tabular-nums leading-none tracking-tighter">
              {fmt(result.totalAnnualSavingsUsd)}
            </p>
            <p className="text-slate-500 text-sm mt-2 font-mono">per year</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 border-t border-white/5 pt-6">
          <div>
            <p className="text-xs text-slate-500 font-mono uppercase tracking-wider mb-1">Current Stack</p>
            <p className="text-xl font-bold text-white tabular-nums">{fmt(result.totalCurrentMonthlyUsd)}/mo</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-mono uppercase tracking-wider mb-1">Optimised Stack</p>
            <p className="text-xl font-bold text-emerald-400 tabular-nums">{fmt(result.totalRecommendedMonthlyUsd)}/mo</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-mono uppercase tracking-wider mb-1">Ledger Capturable</p>
            <p className="text-xl font-bold text-blue-400 tabular-nums">{fmt(result.credexCaptureableAnnualUsd)}/yr</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ToolRow({ row }: { row: ToolAuditRow }) {
  const saving = -row.deltaMonthlyUsd;
  const hasSaving = saving > 0;
  const isDrop = row.recommendedPlan === "drop";
  return (
    <div className={`grid grid-cols-12 gap-2 px-4 py-4 border-b border-white/5 last:border-0 hover:bg-white/[0.02] ${hasSaving ? "" : "opacity-60"}`}>
      <div className="col-span-3 flex items-center"><span className="font-semibold text-white text-sm">{row.displayName}</span></div>
      <div className="col-span-2">
        <p className="text-sm font-mono text-white tabular-nums">{fmt(row.currentMonthlyUsd)}/mo</p>
        <p className="text-xs text-slate-500 font-mono mt-0.5">{planLabel(row.currentPlan)}</p>
      </div>
      <div className="col-span-2">
        {isDrop ? (
          <span className="text-xs font-mono font-bold text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded">DROP</span>
        ) : (
          <>
            <p className="text-sm font-mono text-emerald-400 tabular-nums">{fmt(row.recommendedMonthlyUsd)}/mo</p>
            <p className="text-xs text-slate-500 font-mono mt-0.5">{planLabel(row.recommendedPlan as string)}</p>
          </>
        )}
      </div>
      <div className="col-span-2 flex items-center">
        {hasSaving ? (
          <span className="text-sm font-mono font-bold text-emerald-400 tabular-nums">−{fmt(saving)}/mo</span>
        ) : (
          <span className="text-xs text-slate-600 font-mono">No change</span>
        )}
      </div>
      <div className="col-span-3"><p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{row.reason}</p></div>
    </div>
  );
}

function InsightCard({ insight }: { insight: AuditInsight }) {
  const colorClass = INSIGHT_COLORS[insight.type] ?? "bg-slate-500/10 text-slate-400 border-slate-500/30";
  const label = INSIGHT_LABELS[insight.type] ?? insight.type;
  return (
    <Card className="border-white/8 bg-white/[0.02] hover:bg-white/[0.04]">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className={`text-[10px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded border ${colorClass}`}>{label}</span>
              {insight.credexApplicable && (
                <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded uppercase tracking-widest">Ledger Applicable</span>
              )}
            </div>
            <h3 className="text-sm font-semibold text-white mb-1.5">{insight.title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{insight.reason}</p>
            {insight.recommendedAction && (
              <p className="text-xs text-emerald-400/80 font-mono mt-2">→ {insight.recommendedAction}</p>
            )}
          </div>
          <div className="text-right shrink-0">
            <p className="text-xl font-black text-emerald-400 tabular-nums">{fmt(insight.monthlySavingsUsd)}</p>
            <p className="text-xs text-slate-500 font-mono">/mo</p>
            <p className="text-xs text-slate-600 font-mono mt-0.5">{Math.round(insight.confidence * 100)}% confident</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ResultsView({ result, onReset }: { result: AuditResult; onReset: () => void }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen text-white font-sans">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[400px] bg-emerald-500/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[120px]" />
      </div>
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono text-slate-600 uppercase tracking-widest">Ledger · AI Spend Audit</span>
          <button onClick={onReset} className="text-xs font-mono text-slate-500 hover:text-emerald-400 uppercase tracking-widest">← Run another audit</button>
        </div>

        <ResultsHero result={result} />

        {result.toolRows.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-xs font-mono text-slate-500 uppercase tracking-[0.25em]">Stack Analysis</h2>
            <div className="rounded-xl border border-white/10 overflow-hidden">
              <div className="grid grid-cols-12 gap-2 px-4 py-3 bg-white/[0.03] border-b border-white/10">
                <p className="col-span-3 text-xs font-mono text-slate-500 uppercase tracking-wider">Tool</p>
                <p className="col-span-2 text-xs font-mono text-slate-500 uppercase tracking-wider">Current</p>
                <p className="col-span-2 text-xs font-mono text-slate-500 uppercase tracking-wider">Recommended</p>
                <p className="col-span-2 text-xs font-mono text-slate-500 uppercase tracking-wider">Delta</p>
                <p className="col-span-3 text-xs font-mono text-slate-500 uppercase tracking-wider">Reason</p>
              </div>
              {result.toolRows.map((row) => <ToolRow key={row.toolId + row.displayName} row={row} />)}
            </div>
          </div>
        )}

        {result.insights.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-xs font-mono text-slate-500 uppercase tracking-[0.25em]">Findings</h2>
            <div className="space-y-3">
              {result.insights.map((i, idx) => <InsightCard key={idx} insight={i} />)}
            </div>
          </div>
        )}

        {result.credexCaptureableAnnualUsd > 0 && (
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6 md:p-8">
            <p className="text-xs font-mono text-emerald-400 uppercase tracking-widest mb-2">Next Step</p>
            <h3 className="text-xl font-bold text-white mb-2">
              Capture {fmt(result.credexCaptureableAnnualUsd)}/yr with Ledger Credits
            </h3>
            <p className="text-sm text-slate-400 mb-6 max-w-lg">
              Ledger pre-purchases AI API credits in bulk and passes the savings to you. 15–25% below list price. Same APIs. Zero lock-in.
            </p>
            <Button className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold h-11 px-6">
              Book a Free Consultation →
            </Button>
          </div>
        )}

        <div className="space-y-3">
          <h2 className="text-xs font-mono text-slate-500 uppercase tracking-[0.25em]">Share Your Results</h2>
          <Button variant="outline" onClick={handleCopy} className="border-white/10 text-white hover:bg-white/5 font-mono text-xs">
            {copied ? "✓ Copied!" : "Copy Link"}
          </Button>
        </div>

        <div className="border-t border-white/5 pt-6">
          <p className="text-xs text-slate-700 font-mono text-center">
            Prices sourced from official vendor pages · Last verified April 2025 · Not financial advice
          </p>
        </div>
      </div>
    </div>
  );
}
