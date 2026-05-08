export type AIToolId =
  | "cursor"
  | "github_copilot"
  | "claude_anthropic"
  | "chatgpt_openai"
  | "gemini_google"
  | "codeium"
  | "tabnine"
  | "perplexity"
  | "notion_ai"
  | "grammarly_business"
  | "jasper"
  | "midjourney"
  | "runway"
  | "eleven_labs"
  | "other";

export type PlanTier = "free" | "pro" | "team" | "business" | "enterprise";

export type PrimaryUseCase =
  | "coding"
  | "writing_content"
  | "data_analysis"
  | "design_creative"
  | "customer_support"
  | "research"
  | "sales_marketing"
  | "multi_purpose";

export type InsightType =
  | "over_provisioning"
  | "consolidation"
  | "credit_opportunity"
  | "redundancy"
  | "upgrade_saves";

export interface UserToolInput {
  toolId: AIToolId;
  displayName?: string;
  plan: PlanTier;
  seats: number;
  actualMonthlySpendUsd?: number;
  utilizationPercent?: number;
  yearsSubscribed?: number;
}

export interface AuditFormSubmission {
  tools: UserToolInput[];
  primaryUseCase: PrimaryUseCase;
  teamSize: number;
  companyStage?: string;
}

export interface AuditInsight {
  type: InsightType;
  title: string;
  reason: string;
  affectedToolIds: AIToolId[];
  monthlySavingsUsd: number;
  recommendedAction?: string;
  credexApplicable: boolean;
  confidence: number;
}

export interface ToolAuditRow {
  toolId: AIToolId;
  displayName: string;
  currentMonthlyUsd: number;
  recommendedMonthlyUsd: number;
  deltaMonthlyUsd: number;
  currentPlan: PlanTier;
  recommendedPlan: PlanTier | "drop" | "keep";
  reason: string;
  linkedInsightIds: string[];
}

export interface AuditResult {
  auditId: string;
  generatedAt: string;
  totalCurrentMonthlyUsd: number;
  totalRecommendedMonthlyUsd: number;
  totalMonthlySavingsUsd: number;
  totalAnnualSavingsUsd: number;
  credexCaptureableAnnualUsd: number;
  toolRows: ToolAuditRow[];
  insights: AuditInsight[];
  primaryUseCase: PrimaryUseCase;
  teamSize: number;
  savingsTier: "high" | "medium" | "low";
  aiSummaryParagraph: string | null;
}

export interface PlanPrice {
  tier: PlanTier;
  monthlyUsdPerSeat: number;
  annualUsdPerSeat: number;
  minSeats: number;
  maxSeats: number | null;
  sourceUrl: string;
  lastVerified: string;
}

export interface ToolPricingEntry {
  toolId: AIToolId;
  displayName: string;
  vendor: string;
  plans: PlanPrice[];
  hasKnownSubstitutes: boolean;
  substituteToolIds?: AIToolId[];
}
