# Pricing Data & Methodology

## Data Sources

All pricing data is sourced directly from vendor websites and official documentation. Data is updated quarterly to reflect current pricing.

### Primary Sources
- **Cursor**: https://cursor.sh/pricing
- **GitHub Copilot**: https://github.com/features/copilot
- **OpenAI (ChatGPT)**: https://openai.com/pricing
- **Anthropic (Claude)**: https://www.anthropic.com/pricing
- **Perplexity**: https://www.perplexity.ai/pricing
- **Replit**: https://replit.com/pricing
- **Mermaid**: https://mermaid.live/pricing
- **v0**: https://v0.dev/pricing
- **Bolt.new**: https://bolt.new/pricing
- **Lovable**: https://lovable.dev/pricing
- **Tempo**: https://tempo.so/pricing
- **Codeium**: https://codeium.com/pricing
- **Tabnine**: https://www.tabnine.com/pricing
- **Sourcegraph Cody**: https://sourcegraph.com/cody

## Pricing Structure

### Seat-Based Models
Most AI coding tools use seat-based pricing where cost scales with team size.

```typescript
interface SeatBasedPricing {
  monthlyPrice: number;    // Cost per seat per month
  annualPrice?: number;    // Optional annual discount price
  minSeats?: number;       // Minimum seats required
  maxSeats?: number;       // Maximum seats allowed
}
```

### Usage-Based Models
Some tools charge based on API calls or token usage.

```typescript
interface UsageBasedPricing {
  basePrice: number;       // Base monthly cost
  includedUsage: number;   // Free tier usage
  overageRate: number;     // Cost per additional unit
  unit: 'tokens' | 'requests' | 'characters';
}
```

### Credit-Based Models
Several tools offer credit systems for flexible usage.

```typescript
interface CreditBasedPricing {
  creditsIncluded: number; // Monthly credits
  creditCost: number;      // Cost per credit pack
  creditPackSize: number;  // Credits per pack
}
```

## Current Pricing Catalog

### Cursor
```typescript
{
  toolId: 'cursor',
  name: 'Cursor',
  plans: [
    { tier: 'free', monthlyPrice: 0, limits: 'Basic features' },
    { tier: 'pro', monthlyPrice: 20, limits: 'Unlimited usage' },
    { tier: 'business', monthlyPrice: 40, limits: 'Team features' }
  ]
}
```

### GitHub Copilot
```typescript
{
  toolId: 'github_copilot',
  name: 'GitHub Copilot',
  plans: [
    { tier: 'individual', monthlyPrice: 10, annualPrice: 100 },
    { tier: 'business', monthlyPrice: 19, annualPrice: 190 }
  ]
}
```

### ChatGPT (OpenAI)
```typescript
{
  toolId: 'chatgpt_openai',
  name: 'ChatGPT',
  plans: [
    { tier: 'free', monthlyPrice: 0 },
    { tier: 'plus', monthlyPrice: 20 },
    { tier: 'team', monthlyPrice: 30, minSeats: 2 },
    { tier: 'enterprise', customPricing: true }
  ]
}
```

## Audit Rules Engine

### Over-Provisioning Detection
```typescript
function detectOverProvisioning(
  tool: ToolConfig,
  seats: number,
  teamSize: number,
  useCase: PrimaryUseCase
): AuditFinding {
  const utilizationRate = calculateUtilizationRate(seats, teamSize, useCase);

  if (utilizationRate < 0.7) {
    const optimalSeats = Math.ceil(teamSize * 0.85);
    const monthlySavings = (seats - optimalSeats) * tool.monthlyPrice;

    return {
      type: 'over_provisioning',
      severity: 'high',
      savings: monthlySavings * 12,
      recommendation: `Reduce ${tool.name} seats from ${seats} to ${optimalSeats}`,
      citation: tool.pricingUrl
    };
  }
}
```

### Redundancy Detection
```typescript
function detectRedundancy(tools: ToolInput[]): AuditFinding[] {
  const codingTools = tools.filter(t =>
    ['cursor', 'github_copilot', 'tabnine', 'codeium'].includes(t.toolId)
  );

  if (codingTools.length > 2) {
    return [{
      type: 'redundancy',
      severity: 'medium',
      savings: calculateRedundancySavings(codingTools),
      recommendation: 'Consolidate overlapping AI coding tools',
      citation: 'Industry analysis of AI tool feature overlap'
    }];
  }
}
```

### Annual Discount Optimization
```typescript
function optimizeAnnualDiscount(tool: ToolConfig, seats: number): AuditFinding {
  if (tool.annualPrice && tool.monthlyPrice) {
    const monthlyCost = seats * tool.monthlyPrice;
    const annualCost = seats * tool.annualPrice;
    const savings = (monthlyCost * 12) - annualCost;

    if (savings > 100) { // Only recommend if significant savings
      return {
        type: 'annual_discount',
        severity: 'medium',
        savings: savings,
        recommendation: `Switch ${tool.name} to annual billing`,
        citation: tool.pricingUrl
      };
    }
  }
}
```

## Data Validation

### Pricing Accuracy
- **Source Verification**: All prices verified against vendor websites
- **Update Frequency**: Quarterly reviews and updates
- **Historical Tracking**: Version control for pricing changes

### Calculation Validation
- **Unit Tests**: Comprehensive test coverage for all calculations
- **Manual Verification**: Cross-checking with vendor pricing calculators
- **Edge Case Testing**: Unusual seat counts and pricing tiers

## Usage Patterns Analysis

### Team Size Optimization
```typescript
const utilizationRates = {
  coding: {
    cursor: 0.9,      // Most developers use Cursor
    copilot: 0.8,     // High adoption for pair programming
    tabnine: 0.6,     // Some teams prefer alternatives
    codeium: 0.5      // Lower adoption rate
  },
  writing: {
    chatgpt: 0.7,     // Popular for content creation
    claude: 0.4,      // Niche usage
    perplexity: 0.3   // Research-focused
  }
};
```

### Use Case Mapping
```typescript
const toolUseCases = {
  cursor: ['coding', 'debugging', 'refactoring'],
  copilot: ['coding', 'code_completion', 'documentation'],
  chatgpt: ['writing', 'analysis', 'planning'],
  claude: ['writing', 'analysis', 'coding'],
  perplexity: ['research', 'analysis']
};
```

## Cost Calculation Methodology

### Monthly Cost Calculation
```typescript
function calculateMonthlyCost(
  tool: ToolConfig,
  seats: number,
  billingCycle: 'monthly' | 'annual' = 'monthly'
): number {
  const basePrice = billingCycle === 'annual'
    ? tool.annualPrice || tool.monthlyPrice
    : tool.monthlyPrice;

  return seats * basePrice;
}
```

### Annual Savings Projection
```typescript
function calculateAnnualSavings(findings: AuditFinding[]): number {
  return findings.reduce((total, finding) => {
    return total + (finding.savings || 0);
  }, 0);
}
```

## Data Update Process

### Quarterly Review Process
1. **Vendor Website Review**: Check all 14+ tool pricing pages
2. **API Integration Check**: Verify any API-based pricing
3. **Plan Changes**: Document new plans or pricing adjustments
4. **Test Updates**: Update unit tests with new pricing
5. **Deployment**: Release updated pricing data

### Automated Monitoring
- **Price Change Alerts**: Monitor for pricing updates
- **Competitor Analysis**: Track competitive positioning
- **Usage Pattern Updates**: Adjust utilization rates based on user data

## Compliance & Ethics

### Data Accuracy
- **Citation Required**: Every recommendation must link to source
- **Transparency**: All calculations are deterministic and auditable
- **No Bias**: Recommendations based solely on pricing math

### Vendor Relationships
- **Neutral Analysis**: No vendor partnerships influence recommendations
- **Fair Representation**: All major AI tools included regardless of partnerships
- **User Choice**: Recommendations empower users to make informed decisions

## Future Pricing Considerations

### Emerging Trends
- **Usage-Based Shift**: Move from seat-based to consumption-based pricing
- **Enterprise Tiers**: Custom pricing for large organizations
- **Credit Systems**: Flexible usage with credit-based models

### Data Expansion
- **New Tools**: Continuous addition of new AI tools
- **Regional Pricing**: Geographic pricing variations
- **Currency Support**: Multi-currency pricing display

### Advanced Analytics
- **Predictive Pricing**: Forecast pricing changes
- **Usage Optimization**: AI-powered seat allocation
- **Procurement Intelligence**: Market intelligence for buyers