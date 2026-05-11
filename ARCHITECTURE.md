# Architecture Overview

## System Architecture

Credex (Ledger) is built as a full-stack web application using modern React patterns and serverless deployment.

### Frontend Architecture

- **Framework**: React 19 with TanStack Router
- **Styling**: Tailwind CSS with custom design system
- **State Management**: TanStack Query for server state
- **Forms**: React Hook Form with Zod validation
- **UI Components**: Radix UI primitives with custom styling

### Backend Architecture

- **Runtime**: TanStack React Start (built on Vite)
- **Deployment**: Cloudflare Workers
- **API**: RESTful endpoints with TypeScript
- **Data Processing**: Client-side audit engine

### Key Components

#### Audit Engine (`src/lib/auditEngine.ts`)
- Citation-backed rules engine
- Processes tool subscriptions against pricing data
- Calculates waste and savings opportunities
- Deterministic calculations with no external dependencies

#### Pricing Data (`src/lib/pricingData.ts`)
- Centralized pricing catalog for 14+ AI tools
- Monthly and annual pricing tiers
- Seat-based and usage-based models
- Regularly updated from vendor sources

#### Components Structure
```
src/
├── components/
│   ├── ui/           # Reusable UI components
│   ├── AuditForm.tsx # Main audit input form
│   ├── ResultsView.tsx # Audit results display
│   ├── MoneyFlow.tsx # Financial visualization
│   └── ScrollReveal.tsx # Animation components
├── lib/
│   ├── auditEngine.ts # Core business logic
│   ├── pricingData.ts # Tool pricing data
│   └── utils.ts      # Utility functions
├── routes/           # TanStack Router routes
└── types/           # TypeScript type definitions
```

### Data Flow

1. **User Input**: Tool selections and seat counts via AuditForm
2. **Validation**: Zod schemas ensure data integrity
3. **Processing**: Audit engine applies rules against pricing data
4. **Results**: Deterministic calculations with savings breakdown
5. **Display**: ResultsView renders findings with export options

### Deployment Architecture

- **Development**: Local Vite dev server
- **Production**: Cloudflare Workers for global CDN
- **Build Process**: Vite bundler with TypeScript compilation
- **Static Assets**: Served via Cloudflare's edge network

### Security Considerations

- **Client-side Processing**: No user data sent to servers
- **No Authentication**: Public access with no user accounts
- **CSP Headers**: Content Security Policy for XSS protection
- **HTTPS Only**: Enforced SSL/TLS encryption

### Performance Optimizations

- **Code Splitting**: Route-based splitting with TanStack Router
- **Lazy Loading**: Components loaded on demand
- **Bundle Analysis**: Optimized chunk sizes
- **Edge Caching**: Cloudflare Workers for fast global delivery