# Credex AI Audit Tool - Metrics & Measurement Framework

## North Star Metric

**High-Savings Leads Captured (Monthly)**

Why this metric: Credex's business model is lead generation for its discounted AI credit business. The true value isn't usage volume—it's qualified leads with real savings opportunities (>$500/month identified) who provide contact information. These are conversion-ready prospects.

**Formula**: `Audits Completed → Savings ≥$500/month → Email Captured = 1 High-Savings Lead`

**Target**: 200 high-savings leads by end of month 1, 1,000 by end of month 3

---

## Input Metrics (Drive North Star)

### 1. Total Audits Completed
- **Why**: Volume signal; higher completion = more leads in pipeline
- **Baseline**: 0 week 1 → 2,000 by week 4
- **Instrumentation**: Page visit → audit submission → results page view
- **Good/Bad**: >200/day = good, <50/day = pivot signal

### 2. Audit Conversion Rate (Audit Started → Completed)
- **Why**: Measures friction; if people drop mid-form, UX is broken
- **Target**: ≥80% completion rate
- **Instrumentation**: Track form abandonment at each step
- **Bad signal**: <60% means redesign needed

### 3. High-Savings Rate (% of Audits Finding >$500/mo savings)
- **Why**: Determines lead quality and monetization potential
- **Target**: ≥25% of audits
- **Instrumentation**: Calculate savings distribution
- **Bad signal**: <10% means messaging/targeting is off

### 4. Email Capture Rate (Results Shown → Email Provided)
- **Why**: Direct conversion to lead list
- **Target**: ≥40% of completed audits
- **Instrumentation**: Page event when email submitted
- **Context**: Higher savings = higher capture rate expected

---

## Secondary Metrics

### Engagement & Virality
- **Public Link Shares**: Track via referrer data on shared audit URLs
- **Return Visitors**: % of users who revisit after first audit
- **Benchmark Curiosity**: % who click "how do we compare?" benchmarking section

### Lead Quality Indicators
- **Team Size**: Only interested in 5-200 person teams (sweet spot for AI spend)
- **Savings Amount**: Sort leads by savings potential ($2K/mo+ = highest priority)
- **Industry**: Track which verticals send highest-quality leads

### Business Metrics
- **CAC** (cost per lead): $0 initially (no paid ads), track once you add paid
- **Lead → Consultation Booking Rate**: % of emailed leads who book Credex consultation
- **Consultation → Purchase Rate**: % who buy discounted AI credits

---

## What to Instrument First

### Week 1 (MVP Launch)
1. Audit completion tracking (form submission → results view)
2. Savings calculation accuracy (validate audit logic)
3. Email capture on results page
4. Basic page analytics (bounce rate, time on page)

### Week 2-3 (Optimization)
1. Form abandonment by step (where do users drop?)
2. Savings distribution histogram (what % find $500+ savings?)
3. Email capture rate by savings tier (do high-savings users convert better?)
4. Public link clicks (is it shareable?)

### Week 4+ (Growth)
1. Referral source tracking (where are audits coming from? HN? Twitter? direct?)
2. Return visitor cohort analysis
3. Lead quality scoring (team size, savings, industry)
4. Consultation booking funnel

---

## Pivot Triggers

**Stop what you're doing if:**

- **Audit completion rate drops below 60%**: Form is too complex or unclear
- **High-savings rate stays below 10%**: Tool isn't finding real opportunities; audit logic may be wrong
- **Email capture stays below 25%**: Users don't see value in lead magnet
- **Zero organic traffic after week 2**: Product-market fit signal is weak
- **Savings rate skews very high (>80%)**: You may be over-identifying savings (false positives)

**Opportunistic pivots to test:**

- If completion rate is high but email capture low: Try gating PDF export
- If certain tools drive higher savings: Feature those prominently
- If certain team sizes convert better: Target messaging to that segment
- If benchmarking section is popular: Build that feature more

---

## Monthly Review Checklist

- [ ] North Star metric: # high-savings leads captured
- [ ] Input metrics: audits completed, completion rate, high-savings rate, email capture rate
- [ ] Referral sources: where did traffic come from?
- [ ] Lead quality breakdown: team sizes, industries, savings ranges
- [ ] Consulting bookings: how many leads → consultations?
- [ ] One thing that worked, one that didn't
- [ ] Decision: iterate on current approach or pivot?