/**
 * lib/auditEngine.ts
 *
 * THE CORE ENGINE.
 * Pure function — no side-effects, no async, no API calls.
 * Takes a form submission, returns a complete AuditResult.
 *
 * Every dollar figure is derived from PRICING_CATALOG constants.
 * Every insight includes a human-readable `reason` string that cites
 * plan names and dollar amounts — auditable by any finance reviewer.
 */

const uuidv4 = () => crypto.randomUUID();
import { PRICING_MAP, getMonthlyPricePerSeat } from "./pricingData";
import type {
  AuditFormSubmission,
  AuditInsight,
  AuditResult,
  InsightType,
  ToolAuditRow,
  UserToolInput,
  AIToolId,
  PlanTier,
} from "@/types/audit";

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

/** Monthly savings threshold to flag a Credex credit opportunity */
const CREDEX_CREDIT_THRESHOLD_USD = 500;

/**
 * Use-case → primary tool taxonomy.
 * If a user's stack contains multiple tools in the same bucket,
 * they are consolidation candidates.
 */
const USE_CASE_PRIMARY_TOOLS: Record<string, AIToolId[]> = {
  coding: ["cursor", "github_copilot", "codeium"],
  writing_content: ["chatgpt_openai", "claude_anthropic", "grammarly_business", "jasper"],
  research: ["perplexity", "chatgpt_openai", "claude_anthropic", "gemini_google"],
  data_analysis: ["chatgpt_openai", "claude_anthropic", "gemini_google"],
  sales_marketing: ["jasper", "chatgpt_openai", "grammarly_business"],
  multi_purpose: [],
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPER FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Resolve the actual monthly spend for a tool.
 * Uses user-supplied figure if present; falls back to catalog price.
 */
function resolveMonthlySpend(tool: UserToolInput): number {
  if (tool.actualMonthlySpendUsd !== undefined) {
    return tool.actualMonthlySpendUsd;
  }
  const catalogPrice = getMonthlyPricePerSeat(tool.toolId, tool.plan);
  if (catalogPrice === null) return 0; // unknown tool / unknown plan
  return catalogPrice * tool.seats;
}

/**
 * Find the cheapest plan tier that accommodates a given seat count.
 */
function cheapestPlanForSeats(
  toolId: AIToolId,
  seats: number
): { tier: PlanTier; monthlyPerSeat: number } | null {
  const entry = PRICING_MAP.get(toolId);
  if (!entry) return null;

  const eligible = entry.plans.filter(
    (p) =>
      p.monthlyUsdPerSeat > 0 &&
      p.minSeats <= seats &&
      (p.maxSeats === null || p.maxSeats >= seats)
  );

  if (eligible.length === 0) return null;

  eligible.sort((a, b) => a.monthlyUsdPerSeat - b.monthlyUsdPerSeat);
  return {
    tier: eligible[0].tier,
    monthlyPerSeat: eligible[0].monthlyUsdPerSeat,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// INSIGHT GENERATORS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * RULE 1: OVER-PROVISIONING
 *
 * Detect when a team plan costs more than equivalent individual plans.
 * Classic example: 2 seats on Copilot Business ($19/seat = $38/mo)
 * vs. 2 × Copilot Pro ($10/seat = $20/mo) → save $18/mo.
 *
 * Triggers when:
 *   - seats <= 4 (small teams where individual plans can be cheaper)
 *   - currentPlan is "team" or "business"
 *   - pro plan × seats < current spend
 */
function detectOverProvisioning(tool: UserToolInput): AuditInsight | null {
  if (!["team", "business", "enterprise"].includes(tool.plan)) return null;
  if (tool.seats > 4) return null; // team plans become economical at scale

  const currentSpend = resolveMonthlySpend(tool);
  const proPrice = getMonthlyPricePerSeat(tool.toolId, "pro");
  if (proPrice === null) return null;

  const proTotalSpend = proPrice * tool.seats;

  if (proTotalSpend >= currentSpend) return null; // no saving

  const savings = currentSpend - proTotalSpend;
  const entry = PRICING_MAP.get(tool.toolId);
  const displayName = entry?.displayName ?? tool.toolId;

  return {
    type: "over_provisioning",
    title: `Downgrade ${displayName} from ${tool.plan} to Pro`,
    reason: `Your ${tool.seats}-seat ${displayName} ${tool.plan} plan costs $${currentSpend}/mo. ` +
      `Switching to ${tool.seats} individual Pro licenses ($${proPrice}/seat) costs $${proTotalSpend}/mo, ` +
      `saving $${savings.toFixed(0)}/mo without losing core features.`,
    affectedToolIds: [tool.toolId],
    monthlySavingsUsd: savings,
    recommendedAction: `Switch ${tool.seats} seats to ${displayName} Pro at $${proPrice}/seat/mo`,
    credexApplicable: savings * 12 >= CREDEX_CREDIT_THRESHOLD_USD,
    confidence: 1.0,
  };
}

/**
 * RULE 2: REDUNDANT CODING ASSISTANTS
 *
 * If a user pays for both Cursor AND GitHub Copilot (or Codeium),
 * they are almost certainly duplicating functionality.
 *
 * Recommendation: Keep the more expensive / more capable one (Cursor),
 * drop the other.
 */
function detectCodingRedundancy(
  tools: UserToolInput[]
): AuditInsight | null {
  const codingTools = tools.filter((t) =>
    ["cursor", "github_copilot", "codeium"].includes(t.toolId)
  );

  if (codingTools.length < 2) return null;

  // Sort by monthly spend desc — keep the most expensive (most used)
  const sorted = [...codingTools].sort(
    (a, b) => resolveMonthlySpend(b) - resolveMonthlySpend(a)
  );
  const keep = sorted[0];
  const drops = sorted.slice(1);

  const monthlySavings = drops.reduce(
    (sum, t) => sum + resolveMonthlySpend(t),
    0
  );

  const keepEntry = PRICING_MAP.get(keep.toolId);
  const keepName = keepEntry?.displayName ?? keep.toolId;
  const dropNames = drops
    .map((t) => PRICING_MAP.get(t.toolId)?.displayName ?? t.toolId)
    .join(" and ");

  return {
    type: "consolidation",
    title: `Consolidate coding assistants — drop ${dropNames}`,
    reason: `${keepName} and ${dropNames} overlap significantly in code completion, ` +
      `chat, and refactoring. Keep ${keepName} (your primary editor) and cancel ` +
      `${dropNames} to save $${monthlySavings.toFixed(0)}/mo with zero capability loss.`,
    affectedToolIds: drops.map((t) => t.toolId),
    monthlySavingsUsd: monthlySavings,
    recommendedAction: `Cancel ${dropNames} subscription(s)`,
    credexApplicable: monthlySavings * 12 >= CREDEX_CREDIT_THRESHOLD_USD,
    confidence: 0.92,
  };
}

/**
 * RULE 3: REDUNDANT LLM CHAT TOOLS
 *
 * If user pays for both ChatGPT Plus AND Claude Pro (and/or Gemini Advanced),
 * they're likely paying for overlapping general-purpose LLM access.
 *
 * Recommendation: Keep one based on primary use case.
 */
function detectLLMRedundancy(
  tools: UserToolInput[],
  primaryUseCase: string
): AuditInsight | null {
  const llmTools = tools.filter((t) =>
    ["chatgpt_openai", "claude_anthropic", "gemini_google", "perplexity"].includes(t.toolId)
  );

  if (llmTools.length < 2) return null;

  // Preference map by use case
  const preferredLLM: Record<string, AIToolId> = {
    coding: "chatgpt_openai",
    writing_content: "claude_anthropic",
    research: "perplexity",
    data_analysis: "chatgpt_openai",
    sales_marketing: "claude_anthropic",
    multi_purpose: "claude_anthropic",
  };

  const keepId: AIToolId = preferredLLM[primaryUseCase] ?? "claude_anthropic";
  const keepTool = llmTools.find((t) => t.toolId === keepId) ?? llmTools[0];
  const drops = llmTools.filter((t) => t.toolId !== keepTool.toolId);

  const monthlySavings = drops.reduce(
    (sum, t) => sum + resolveMonthlySpend(t),
    0
  );

  const keepName =
    PRICING_MAP.get(keepTool.toolId)?.displayName ?? keepTool.toolId;
  const dropNames = drops
    .map((t) => PRICING_MAP.get(t.toolId)?.displayName ?? t.toolId)
    .join(" and ");

  return {
    type: "consolidation",
    title: `Consolidate LLM subscriptions — standardise on ${keepName}`,
    reason: `For ${primaryUseCase.replace("_", " ")}, ${keepName} covers 95%+ of use cases. ` +
      `Cancelling ${dropNames} saves $${monthlySavings.toFixed(0)}/mo. ` +
      `If specific tasks require ${dropNames}, use pay-per-use API credits instead of a flat subscription.`,
    affectedToolIds: drops.map((t) => t.toolId),
    monthlySavingsUsd: monthlySavings,
    recommendedAction: `Cancel ${dropNames}; access via API credits for edge-case usage`,
    credexApplicable: monthlySavings * 12 >= CREDEX_CREDIT_THRESHOLD_USD,
    confidence: 0.85,
  };
}

/**
 * RULE 4: GRAMMARLY REDUNDANCY
 *
 * If the user has ChatGPT, Claude, or Gemini, Grammarly's core value prop
 * (grammar checking, tone adjustment, writing improvement) is substantially
 * covered. Flag for consolidation.
 */
function detectGrammarlyRedundancy(
  tools: UserToolInput[]
): AuditInsight | null {
  const hasGrammarly = tools.find((t) => t.toolId === "grammarly_business");
  const hasGeneralLLM = tools.find((t) =>
    ["chatgpt_openai", "claude_anthropic", "gemini_google"].includes(t.toolId)
  );

  if (!hasGrammarly || !hasGeneralLLM) return null;

  const grammarlySpend = resolveMonthlySpend(hasGrammarly);
  const llmName =
    PRICING_MAP.get(hasGeneralLLM.toolId)?.displayName ?? hasGeneralLLM.toolId;

  return {
    type: "redundancy",
    title: "Replace Grammarly Business with your existing LLM",
    reason: `You already pay for ${llmName}, which handles grammar, tone rewriting, ` +
      `and proofreading via custom instructions. Grammarly Business at $${grammarlySpend.toFixed(0)}/mo ` +
      `is redundant for most writing workflows. Switching saves $${grammarlySpend.toFixed(0)}/mo.`,
    affectedToolIds: ["grammarly_business"],
    monthlySavingsUsd: grammarlySpend,
    recommendedAction: "Cancel Grammarly Business; create a reusable editing prompt in your LLM",
    credexApplicable: grammarlySpend * 12 >= CREDEX_CREDIT_THRESHOLD_USD,
    confidence: 0.78,
  };
}

/**
 * RULE 5: CREDEX CREDIT OPPORTUNITY
 *
 * If total annual API/SaaS spend exceeds a threshold, flag that
 * Credex discounted credits can reduce the largest line items.
 * This is the primary commercial signal for Credex lead qualification.
 */
function detectCredexOpportunity(
  tools: UserToolInput[],
  totalMonthlySpend: number
): AuditInsight | null {
  const annualSpend = totalMonthlySpend * 12;

  // Only surfaces if annual AI spend > $1,200 (meaningful discount opportunity)
  if (annualSpend < 1200) return null;

  const credexApplicableTools = tools.filter((t) =>
    ["chatgpt_openai", "claude_anthropic", "gemini_google", "github_copilot"].includes(t.toolId)
  );

  if (credexApplicableTools.length === 0) return null;

  const credexToolSpend = credexApplicableTools.reduce(
    (sum, t) => sum + resolveMonthlySpend(t),
    0
  );
  // Credex discounts average 15–25% on API credits vs. list price
  const conservativeSavings = credexToolSpend * 0.15;

  return {
    type: "credit_opportunity",
    title: `Credex credits could save ~$${(conservativeSavings * 12).toFixed(0)}/yr on API spend`,
    reason: `Your team spends ~$${credexToolSpend.toFixed(0)}/mo on API-backed tools. ` +
      `Credex pre-purchased credits typically deliver 15–25% below list price, ` +
      `which translates to $${(conservativeSavings * 12).toFixed(0)}–$${(credexToolSpend * 0.25 * 12).toFixed(0)}/yr in savings ` +
      `with no change to your stack.`,
    affectedToolIds: credexApplicableTools.map((t) => t.toolId),
    monthlySavingsUsd: conservativeSavings,
    recommendedAction: "Schedule a Credex consultation to quote your specific volume",
    credexApplicable: true,
    confidence: 0.75,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// BUILD TOOL ROWS
// ─────────────────────────────────────────────────────────────────────────────

function buildToolRow(
  tool: UserToolInput,
  relatedInsights: AuditInsight[]
): ToolAuditRow {
  const entry = PRICING_MAP.get(tool.toolId);
  const displayName = entry?.displayName ?? tool.displayName ?? tool.toolId;
  const currentMonthlyUsd = resolveMonthlySpend(tool);

  // Find the most impactful insight for this tool
  const dropInsight = relatedInsights.find(
    (i) =>
      i.affectedToolIds.includes(tool.toolId) &&
      ["consolidation", "redundancy"].includes(i.type)
  );

  const downgradeInsight = relatedInsights.find(
    (i) =>
      i.affectedToolIds.includes(tool.toolId) &&
      i.type === "over_provisioning"
  );

  let recommendedMonthlyUsd = currentMonthlyUsd;
  let recommendedPlan: ToolAuditRow["recommendedPlan"] = "keep";
  let reason = "No changes recommended.";

  if (dropInsight) {
    recommendedMonthlyUsd = 0;
    recommendedPlan = "drop";
    reason = dropInsight.reason;
  } else if (downgradeInsight) {
    const cheaper = cheapestPlanForSeats(tool.toolId, tool.seats);
    recommendedMonthlyUsd = cheaper
      ? cheaper.monthlyPerSeat * tool.seats
      : currentMonthlyUsd;
    recommendedPlan = cheaper?.tier ?? "pro";
    reason = downgradeInsight.reason;
  }

  return {
    toolId: tool.toolId,
    displayName,
    currentMonthlyUsd,
    recommendedMonthlyUsd,
    deltaMonthlyUsd: recommendedMonthlyUsd - currentMonthlyUsd,
    currentPlan: tool.plan,
    recommendedPlan,
    reason,
    linkedInsightIds: relatedInsights
      .filter((i) => i.affectedToolIds.includes(tool.toolId))
      .map((_, idx) => `insight_${idx}`),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN EXPORT — THE PURE AUDIT FUNCTION
// ─────────────────────────────────────────────────────────────────────────────

export function runAudit(submission: AuditFormSubmission): AuditResult {
  const { tools, primaryUseCase, teamSize } = submission;

  // ── 1. Generate all insights ──────────────────────────────────────────────
  const insights: AuditInsight[] = [];

  // Per-tool: over-provisioning
  for (const tool of tools) {
    const insight = detectOverProvisioning(tool);
    if (insight) insights.push(insight);
  }

  // Cross-tool: redundancy checks
  const codingRedundancy = detectCodingRedundancy(tools);
  if (codingRedundancy) insights.push(codingRedundancy);

  const llmRedundancy = detectLLMRedundancy(tools, primaryUseCase);
  if (llmRedundancy) insights.push(llmRedundancy);

  const grammarlyRedundancy = detectGrammarlyRedundancy(tools);
  if (grammarlyRedundancy) insights.push(grammarlyRedundancy);

  // ── 2. Financial totals (before Credex insight) ───────────────────────────
  const totalCurrentMonthlyUsd = tools.reduce(
    (sum, t) => sum + resolveMonthlySpend(t),
    0
  );

  // Hard savings = insights with confidence >= 0.85
  const confirmedSavings = insights
    .filter((i) => i.confidence >= 0.85)
    .reduce((sum, i) => sum + i.monthlySavingsUsd, 0);

  const totalRecommendedMonthlyUsd = Math.max(
    0,
    totalCurrentMonthlyUsd - confirmedSavings
  );

  // ── 3. Credex opportunity (needs total to calculate) ─────────────────────
  const credexInsight = detectCredexOpportunity(tools, totalRecommendedMonthlyUsd);
  if (credexInsight) insights.push(credexInsight);

  // ── 4. Sort insights by savings desc ─────────────────────────────────────
  insights.sort((a, b) => b.monthlySavingsUsd - a.monthlySavingsUsd);

  // ── 5. Build per-tool rows ────────────────────────────────────────────────
  const toolRows = tools.map((tool) => buildToolRow(tool, insights));

  // ── 6. Final financials ───────────────────────────────────────────────────
  const totalMonthlySavingsUsd = Math.max(0, confirmedSavings);
  const totalAnnualSavingsUsd = totalMonthlySavingsUsd * 12;

  const credexCaptureableAnnualUsd = credexInsight
    ? credexInsight.monthlySavingsUsd * 12
    : 0;

  // ── 7. Savings tier ───────────────────────────────────────────────────────
  const savingsTier =
    totalMonthlySavingsUsd > 500
      ? "high"
      : totalMonthlySavingsUsd >= 100
      ? "medium"
      : "low";

  return {
    auditId: uuidv4(),
    generatedAt: new Date().toISOString(),
    totalCurrentMonthlyUsd,
    totalRecommendedMonthlyUsd,
    totalMonthlySavingsUsd,
    totalAnnualSavingsUsd,
    credexCaptureableAnnualUsd,
    toolRows,
    insights,
    primaryUseCase,
    teamSize,
    savingsTier,
    aiSummaryParagraph: null, // filled in by /api/summary after streaming
  };
}
