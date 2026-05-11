# Testing Strategy & Coverage

## Testing Philosophy

Credex employs a comprehensive testing strategy focused on business logic reliability and user experience quality. Given the financial nature of the application, testing emphasizes deterministic calculations and data integrity.

## Test Categories

### Unit Tests
**Location**: `src/lib/__tests__/`
**Coverage**: Core business logic and utilities

#### Audit Engine Tests (`auditEngine.test.ts`)
```typescript
describe('runAudit', () => {
  it('calculates waste for over-provisioned seats', () => {
    const input = {
      tools: [{
        toolId: 'github_copilot',
        plan: 'business',
        seats: 50
      }],
      primaryUseCase: 'coding' as PrimaryUseCase,
      teamSize: 25
    };

    const result = runAudit(input);
    expect(result.totalWaste).toBeGreaterThan(0);
    expect(result.recommendations).toContain('Reduce seats from 50 to 25');
  });

  it('identifies redundant subscriptions', () => {
    // Test for duplicate tools with overlapping features
  });

  it('calculates annual discount savings', () => {
    // Test annual vs monthly pricing benefits
  });
});
```

#### Pricing Data Tests (`pricingData.test.ts`)
```typescript
describe('PRICING_CATALOG', () => {
  it('contains all supported tools', () => {
    expect(PRICING_CATALOG).toHaveLength(14);
  });

  it('has valid pricing structures', () => {
    PRICING_CATALOG.forEach(tool => {
      expect(tool.plans).toBeDefined();
      expect(tool.plans.length).toBeGreaterThan(0);
    });
  });

  it('calculates accurate monthly costs', () => {
    const cursorPro = PRICING_CATALOG.find(t => t.toolId === 'cursor');
    const monthlyCost = cursorPro.plans.find(p => p.tier === 'pro').monthlyPrice;
    expect(monthlyCost).toBe(20); // $20/month for Cursor Pro
  });
});
```

### Integration Tests
**Location**: `src/components/__tests__/`
**Coverage**: Component interactions and user flows

#### Audit Form Integration (`AuditForm.test.tsx`)
```typescript
describe('AuditForm', () => {
  it('submits valid audit data', async () => {
    render(<AuditForm onComplete={mockOnComplete} />);

    // Fill out form
    await userEvent.selectOptions(screen.getByLabelText('Primary Use Case'), 'coding');
    await userEvent.type(screen.getByLabelText('Team Size'), '25');

    // Add tools
    await userEvent.click(screen.getByText('Add Tool'));
    await userEvent.selectOptions(screen.getByDisplayValue('Select tool'), 'github_copilot');

    // Submit
    await userEvent.click(screen.getByText('Run Audit'));

    await waitFor(() => {
      expect(mockOnComplete).toHaveBeenCalledWith(expect.objectContaining({
        totalWaste: expect.any(Number),
        recommendations: expect.any(Array)
      }));
    });
  });
});
```

### End-to-End Tests
**Location**: `e2e/`
**Tools**: Playwright
**Coverage**: Complete user journeys

#### Audit Flow E2E (`audit-flow.spec.ts`)
```typescript
test('complete audit workflow', async ({ page }) => {
  await page.goto('/');

  // Navigate to audit form
  await page.click('text=Start Audit');

  // Fill form
  await page.selectOption('select[name="primaryUseCase"]', 'coding');
  await page.fill('input[name="teamSize"]', '25');

  // Add tools
  await page.click('text=Add Tool');
  await page.selectOption('select[name="toolId"]', 'github_copilot');
  await page.fill('input[name="seats"]', '30');

  // Run audit
  await page.click('text=Run Audit');

  // Verify results
  await expect(page.locator('text=Audit Complete')).toBeVisible();
  await expect(page.locator('text=Potential Savings')).toBeVisible();
});
```

## Test Data Strategy

### Mock Data
- **Pricing Updates**: Simulated vendor pricing changes
- **Edge Cases**: Unusual seat counts and tool combinations
- **Error Scenarios**: Network failures and invalid inputs

### Test Fixtures
```typescript
export const mockAuditInput = {
  tools: [
    { toolId: 'cursor', plan: 'pro', seats: 25 },
    { toolId: 'github_copilot', plan: 'business', seats: 30 }
  ],
  primaryUseCase: 'coding' as PrimaryUseCase,
  teamSize: 20
};

export const mockAuditResult = {
  totalWaste: 4500,
  recommendations: [
    'Reduce GitHub Copilot seats from 30 to 20',
    'Switch to annual billing for 15% savings'
  ],
  breakdown: { /* detailed cost analysis */ }
};
```

## Performance Testing

### Bundle Size Tests
```bash
# Check bundle size doesn't exceed limits
npx bundlesize --files dist/client/assets/*.js --max-size 2MB
```

### Audit Performance Tests
```typescript
describe('audit performance', () => {
  it('completes within 90 seconds', async () => {
    const startTime = Date.now();
    const result = runAudit(largeAuditInput);
    const duration = Date.now() - startTime;

    expect(duration).toBeLessThan(90000); // 90 seconds
    expect(result).toBeDefined();
  });
});
```

## Accessibility Testing

### Automated Accessibility Tests
```typescript
import { axe } from 'jest-axe';

describe('accessibility', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(<AuditForm />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
```

### Manual Accessibility Testing
- **Keyboard Navigation**: All interactive elements accessible via keyboard
- **Screen Reader**: Tested with NVDA and JAWS
- **Color Contrast**: WCAG 2.1 AA compliance verified
- **Focus Management**: Logical tab order and visible focus indicators

## Cross-Browser Testing

### Supported Browsers
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Automated Cross-Browser Tests
```typescript
// GitHub Actions workflow
- name: Cross-browser testing
  uses: cypress-io/github-action@v4
  with:
    browser: chrome,firefox,edge
    record: true
```

## Continuous Integration

### GitHub Actions Workflow
```yaml
name: CI
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run test
      - run: npm run build
      - run: npm run e2e
```

## Test Coverage Goals

- **Unit Tests**: 90%+ coverage of business logic
- **Integration Tests**: All major user flows covered
- **E2E Tests**: Critical paths tested
- **Accessibility**: WCAG 2.1 AA compliance
- **Performance**: <90s audit time, <2MB bundle

## Quality Gates

### Pre-commit Hooks
```bash
# Run tests before commit
npm run test
npm run lint
npm run type-check
```

### Code Quality Tools
- **ESLint**: Code style and error detection
- **TypeScript**: Type checking
- **Prettier**: Code formatting
- **Bundle Analyzer**: Bundle size monitoring

## Test Maintenance

### Regular Updates
- **Pricing Data**: Update tests when pricing changes
- **New Features**: Add tests for new functionality
- **Bug Fixes**: Add regression tests

### Test Documentation
- **Test Cases**: Documented in TESTS.md
- **Test Data**: Centralized fixtures
- **Test Helpers**: Reusable utilities

## Success Metrics

- **Test Pass Rate**: 100% on main branch
- **Coverage**: >85% overall coverage
- **Performance**: All tests complete within 5 minutes
- **Reliability**: <1% flaky tests
- **Maintenance**: <30 minutes to update tests for feature changes