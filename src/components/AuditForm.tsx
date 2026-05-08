import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PRICING_CATALOG } from "@/lib/pricingData";
import { runAudit } from "@/lib/auditEngine";
import type { AIToolId, AuditFormSubmission, PlanTier, PrimaryUseCase, UserToolInput, AuditResult } from "@/types/audit";

const USE_CASES: { value: PrimaryUseCase; label: string }[] = [
  { value: "coding", label: "Coding / Engineering" },
  { value: "writing_content", label: "Writing & Content" },
  { value: "research", label: "Research" },
  { value: "data_analysis", label: "Data Analysis" },
  { value: "sales_marketing", label: "Sales & Marketing" },
  { value: "design_creative", label: "Design / Creative" },
  { value: "customer_support", label: "Customer Support" },
  { value: "multi_purpose", label: "Multi-purpose" },
];

interface ToolDraft {
  toolId: AIToolId;
  plan: PlanTier;
  seats: number;
}

const DEFAULT_TOOLS: ToolDraft[] = [
  { toolId: "cursor", plan: "pro", seats: 1 },
  { toolId: "github_copilot", plan: "business", seats: 2 },
];

const fieldCls =
  "mt-2 bg-white/[0.03] border border-white/10 text-white font-light hover:border-white/20 focus:border-[#f5e96a]/50 transition";

export default function AuditForm({ onComplete }: { onComplete: (r: AuditResult) => void }) {
  const [tools, setTools] = useState<ToolDraft[]>(DEFAULT_TOOLS);
  const [primaryUseCase, setPrimaryUseCase] = useState<PrimaryUseCase>("coding");
  const [teamSize, setTeamSize] = useState(5);

  function updateTool(idx: number, patch: Partial<ToolDraft>) {
    setTools((prev) => prev.map((t, i) => (i === idx ? { ...t, ...patch } : t)));
  }
  function addTool() {
    setTools((prev) => [...prev, { toolId: "chatgpt_openai", plan: "pro", seats: 1 }]);
  }
  function removeTool(idx: number) {
    setTools((prev) => prev.filter((_, i) => i !== idx));
  }
  function getPlansFor(toolId: AIToolId): PlanTier[] {
    const entry = PRICING_CATALOG.find((p) => p.toolId === toolId);
    return entry ? entry.plans.map((p) => p.tier) : ["free", "pro", "team", "business"];
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const submission: AuditFormSubmission = {
      tools: tools.map<UserToolInput>((t) => ({ toolId: t.toolId, plan: t.plan, seats: Math.max(1, t.seats) })),
      primaryUseCase,
      teamSize,
    };
    onComplete(runAudit(submission));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label className="text-[10px] font-mono text-white/50 uppercase tracking-[0.3em]">
            01 · Your Stack
          </Label>
          <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest">
            {tools.length} tool{tools.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="space-y-2">
          {tools.map((tool, idx) => {
            const plans = getPlansFor(tool.toolId);
            return (
              <div
                key={idx}
                className="group relative grid grid-cols-12 gap-3 items-end p-4 rounded-xl border border-white/[0.08] bg-white/[0.015] hover:bg-white/[0.03] hover:border-white/15 transition"
              >
                <div className="col-span-12 md:col-span-5">
                  <Label className="text-[10px] font-mono text-white/40 uppercase tracking-wider">Tool</Label>
                  <Select
                    value={tool.toolId}
                    onValueChange={(v) => updateTool(idx, { toolId: v as AIToolId, plan: getPlansFor(v as AIToolId)[0] })}
                  >
                    <SelectTrigger className={fieldCls}><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {PRICING_CATALOG.map((p) => (
                        <SelectItem key={p.toolId} value={p.toolId}>{p.displayName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-6 md:col-span-3">
                  <Label className="text-[10px] font-mono text-white/40 uppercase tracking-wider">Plan</Label>
                  <Select value={tool.plan} onValueChange={(v) => updateTool(idx, { plan: v as PlanTier })}>
                    <SelectTrigger className={fieldCls}><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {plans.map((p) => <SelectItem key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-4 md:col-span-3">
                  <Label className="text-[10px] font-mono text-white/40 uppercase tracking-wider">Seats</Label>
                  <Input
                    type="number"
                    min={1}
                    value={tool.seats}
                    onChange={(e) => updateTool(idx, { seats: parseInt(e.target.value) || 1 })}
                    className={fieldCls}
                  />
                </div>
                <div className="col-span-2 md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeTool(idx)}
                    disabled={tools.length === 1}
                    className="w-9 h-9 rounded-lg border border-white/10 text-white/40 hover:text-red-400 hover:border-red-400/30 disabled:opacity-30 disabled:cursor-not-allowed transition flex items-center justify-center"
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={addTool}
          className="w-full py-3 rounded-xl border border-dashed border-white/15 text-xs font-mono text-white/50 hover:text-white hover:border-white/30 hover:bg-white/[0.02] transition uppercase tracking-widest"
        >
          + Add another tool
        </button>
      </div>

      <div className="space-y-4">
        <Label className="text-[10px] font-mono text-white/50 uppercase tracking-[0.3em]">
          02 · Context
        </Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-[10px] font-mono text-white/40 uppercase tracking-wider">Primary Use Case</Label>
            <Select value={primaryUseCase} onValueChange={(v) => setPrimaryUseCase(v as PrimaryUseCase)}>
              <SelectTrigger className={fieldCls}><SelectValue /></SelectTrigger>
              <SelectContent>
                {USE_CASES.map((u) => <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-[10px] font-mono text-white/40 uppercase tracking-wider">Team Size</Label>
            <Input
              type="number"
              min={1}
              value={teamSize}
              onChange={(e) => setTeamSize(parseInt(e.target.value) || 1)}
              className={fieldCls}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <Button
          type="submit"
          disabled={tools.length < 1}
          className="w-full bg-[#f5e96a] hover:bg-[#f0e145] text-black font-medium h-14 text-base tracking-wide rounded-xl shadow-[0_0_40px_-10px_rgba(245,233,106,0.5)]"
        >
          Run Audit →
        </Button>
        <p className="text-[10px] font-mono text-white/40 text-center uppercase tracking-[0.25em]">
          90 seconds · No signup · Deterministic math
        </p>
      </div>
    </form>
  );
}
