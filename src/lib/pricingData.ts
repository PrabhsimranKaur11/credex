/**
 * lib/pricingData.ts
 * Hardcoded pricing catalog. Every figure links to an official source.
 * UPDATE lastVerified whenever prices change.
 *
 * Companion doc: docs/PRICING_DATA.md (human-readable version)
 */

import type { ToolPricingEntry } from "@/types/audit";

export const PRICING_CATALOG: ToolPricingEntry[] = [
  {
    toolId: "cursor",
    displayName: "Cursor",
    vendor: "Anysphere Inc.",
    hasKnownSubstitutes: true,
    substituteToolIds: ["github_copilot", "codeium"],
    plans: [
      {
        tier: "free",
        monthlyUsdPerSeat: 0,
        annualUsdPerSeat: 0,
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://www.cursor.com/pricing",
        lastVerified: "2025-04-01",
      },
      {
        tier: "pro",
        monthlyUsdPerSeat: 20,
        annualUsdPerSeat: 16, // $192/yr ÷ 12
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://www.cursor.com/pricing",
        lastVerified: "2025-04-01",
      },
      {
        tier: "business",
        monthlyUsdPerSeat: 40,
        annualUsdPerSeat: 40,
        minSeats: 1,
        maxSeats: null,
        sourceUrl: "https://www.cursor.com/pricing",
        lastVerified: "2025-04-01",
      },
    ],
  },
  {
    toolId: "github_copilot",
    displayName: "GitHub Copilot",
    vendor: "GitHub (Microsoft)",
    hasKnownSubstitutes: true,
    substituteToolIds: ["cursor", "codeium"],
    plans: [
      {
        tier: "free",
        monthlyUsdPerSeat: 0,
        annualUsdPerSeat: 0,
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://github.com/features/copilot#pricing",
        lastVerified: "2025-04-01",
      },
      {
        tier: "pro",
        monthlyUsdPerSeat: 10,
        annualUsdPerSeat: 8.33, // $100/yr ÷ 12
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://github.com/features/copilot#pricing",
        lastVerified: "2025-04-01",
      },
      {
        tier: "business",
        monthlyUsdPerSeat: 19,
        annualUsdPerSeat: 19,
        minSeats: 1,
        maxSeats: null,
        sourceUrl: "https://github.com/features/copilot#pricing",
        lastVerified: "2025-04-01",
      },
      {
        tier: "enterprise",
        monthlyUsdPerSeat: 39,
        annualUsdPerSeat: 39,
        minSeats: 1,
        maxSeats: null,
        sourceUrl: "https://github.com/features/copilot#pricing",
        lastVerified: "2025-04-01",
      },
    ],
  },
  {
    toolId: "claude_anthropic",
    displayName: "Claude (Anthropic)",
    vendor: "Anthropic",
    hasKnownSubstitutes: false,
    plans: [
      {
        tier: "free",
        monthlyUsdPerSeat: 0,
        annualUsdPerSeat: 0,
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://claude.ai/upgrade",
        lastVerified: "2025-04-01",
      },
      {
        tier: "pro",
        monthlyUsdPerSeat: 20,
        annualUsdPerSeat: 20,
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://claude.ai/upgrade",
        lastVerified: "2025-04-01",
      },
      {
        tier: "team",
        monthlyUsdPerSeat: 30,
        annualUsdPerSeat: 25, // $300/yr ÷ 12
        minSeats: 5,
        maxSeats: null,
        sourceUrl: "https://claude.ai/upgrade",
        lastVerified: "2025-04-01",
      },
      {
        tier: "enterprise",
        monthlyUsdPerSeat: 0, // Custom — set to 0, flagged in engine
        annualUsdPerSeat: 0,
        minSeats: 50,
        maxSeats: null,
        sourceUrl: "https://www.anthropic.com/contact-sales",
        lastVerified: "2025-04-01",
      },
    ],
  },
  {
    toolId: "chatgpt_openai",
    displayName: "ChatGPT (OpenAI)",
    vendor: "OpenAI",
    hasKnownSubstitutes: true,
    substituteToolIds: ["claude_anthropic"],
    plans: [
      {
        tier: "free",
        monthlyUsdPerSeat: 0,
        annualUsdPerSeat: 0,
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://openai.com/chatgpt/pricing",
        lastVerified: "2025-04-01",
      },
      {
        tier: "pro",
        monthlyUsdPerSeat: 20,
        annualUsdPerSeat: 20,
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://openai.com/chatgpt/pricing",
        lastVerified: "2025-04-01",
      },
      {
        tier: "team",
        monthlyUsdPerSeat: 30,
        annualUsdPerSeat: 25,
        minSeats: 2,
        maxSeats: null,
        sourceUrl: "https://openai.com/chatgpt/pricing",
        lastVerified: "2025-04-01",
      },
      {
        tier: "enterprise",
        monthlyUsdPerSeat: 0, // Custom
        annualUsdPerSeat: 0,
        minSeats: 150,
        maxSeats: null,
        sourceUrl: "https://openai.com/contact-sales",
        lastVerified: "2025-04-01",
      },
    ],
  },
  {
    toolId: "gemini_google",
    displayName: "Gemini Advanced (Google)",
    vendor: "Google",
    hasKnownSubstitutes: true,
    substituteToolIds: ["chatgpt_openai", "claude_anthropic"],
    plans: [
      {
        tier: "free",
        monthlyUsdPerSeat: 0,
        annualUsdPerSeat: 0,
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://one.google.com/about/google-one-ai-premium",
        lastVerified: "2025-04-01",
      },
      {
        tier: "pro",  // Google One AI Premium
        monthlyUsdPerSeat: 19.99,
        annualUsdPerSeat: 16.67,
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://one.google.com/about/google-one-ai-premium",
        lastVerified: "2025-04-01",
      },
      {
        tier: "business", // Google Workspace + Gemini
        monthlyUsdPerSeat: 30,
        annualUsdPerSeat: 30,
        minSeats: 1,
        maxSeats: null,
        sourceUrl: "https://workspace.google.com/intl/en/pricing/",
        lastVerified: "2025-04-01",
      },
    ],
  },
  {
    toolId: "codeium",
    displayName: "Codeium (Windsurf)",
    vendor: "Codeium / Windsurf",
    hasKnownSubstitutes: true,
    substituteToolIds: ["cursor", "github_copilot"],
    plans: [
      {
        tier: "free",
        monthlyUsdPerSeat: 0,
        annualUsdPerSeat: 0,
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://codeium.com/pricing",
        lastVerified: "2025-04-01",
      },
      {
        tier: "pro",
        monthlyUsdPerSeat: 15,
        annualUsdPerSeat: 12.5,
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://codeium.com/pricing",
        lastVerified: "2025-04-01",
      },
      {
        tier: "team",
        monthlyUsdPerSeat: 25,
        annualUsdPerSeat: 20,
        minSeats: 2,
        maxSeats: null,
        sourceUrl: "https://codeium.com/pricing",
        lastVerified: "2025-04-01",
      },
    ],
  },
  {
    toolId: "perplexity",
    displayName: "Perplexity AI",
    vendor: "Perplexity AI Inc.",
    hasKnownSubstitutes: true,
    substituteToolIds: ["chatgpt_openai", "claude_anthropic"],
    plans: [
      {
        tier: "free",
        monthlyUsdPerSeat: 0,
        annualUsdPerSeat: 0,
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://www.perplexity.ai/pro",
        lastVerified: "2025-04-01",
      },
      {
        tier: "pro",
        monthlyUsdPerSeat: 20,
        annualUsdPerSeat: 16.67,
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://www.perplexity.ai/pro",
        lastVerified: "2025-04-01",
      },
      {
        tier: "business",
        monthlyUsdPerSeat: 40,
        annualUsdPerSeat: 33.33,
        minSeats: 1,
        maxSeats: null,
        sourceUrl: "https://www.perplexity.ai/business",
        lastVerified: "2025-04-01",
      },
    ],
  },
  {
    toolId: "notion_ai",
    displayName: "Notion AI",
    vendor: "Notion Labs",
    hasKnownSubstitutes: false,
    plans: [
      {
        tier: "pro",  // Notion AI add-on (requires base plan)
        monthlyUsdPerSeat: 10,
        annualUsdPerSeat: 8,
        minSeats: 1,
        maxSeats: null,
        sourceUrl: "https://www.notion.so/pricing",
        lastVerified: "2025-04-01",
      },
      {
        tier: "business",
        monthlyUsdPerSeat: 10,
        annualUsdPerSeat: 8,
        minSeats: 1,
        maxSeats: null,
        sourceUrl: "https://www.notion.so/pricing",
        lastVerified: "2025-04-01",
      },
    ],
  },
  {
    toolId: "grammarly_business",
    displayName: "Grammarly Business",
    vendor: "Grammarly Inc.",
    hasKnownSubstitutes: true,
    substituteToolIds: ["chatgpt_openai", "claude_anthropic"],
    plans: [
      {
        tier: "free",
        monthlyUsdPerSeat: 0,
        annualUsdPerSeat: 0,
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://www.grammarly.com/plans",
        lastVerified: "2025-04-01",
      },
      {
        tier: "pro",
        monthlyUsdPerSeat: 30,
        annualUsdPerSeat: 12,
        minSeats: 1,
        maxSeats: 1,
        sourceUrl: "https://www.grammarly.com/plans",
        lastVerified: "2025-04-01",
      },
      {
        tier: "business",
        monthlyUsdPerSeat: 15,
        annualUsdPerSeat: 12.5,
        minSeats: 3,
        maxSeats: 149,
        sourceUrl: "https://www.grammarly.com/business",
        lastVerified: "2025-04-01",
      },
    ],
  },
];

/** O(1) lookup map built at module load time */
export const PRICING_MAP = new Map<string, ToolPricingEntry>(
  PRICING_CATALOG.map((entry) => [entry.toolId, entry])
);

/** Get the monthly cost per seat for a specific tool + plan */
export function getMonthlyPricePerSeat(
  toolId: string,
  plan: string
): number | null {
  const entry = PRICING_MAP.get(toolId);
  if (!entry) return null;
  const planEntry = entry.plans.find((p) => p.tier === plan);
  return planEntry?.monthlyUsdPerSeat ?? null;
}
