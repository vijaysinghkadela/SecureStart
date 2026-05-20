# SecureStart

> Cybersecurity Starter Platform for Small Businesses — by Manglam Technical Agency

**Empowering Your Digital Future**

SecureStart is a production-ready cybersecurity assessment and remediation platform built for Indian small businesses. It helps MTA assess, score, explain, and improve the cyber posture of clinics, coaching institutes, agencies, retailers, and MSMEs that handle customer data but have no internal security team.

[![Udyam Registration](https://img.shields.io/badge/Udyam-RJ--15--0094091-red)](https://udyamregistration.gov.in)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green)](https://supabase.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4)](https://tailwindcss.com)

---

## Overview

SecureStart turns one-time security audits into recurring client relationships. It delivers:

- **Quick clarity** — Business owners see what's at risk in under 10 seconds
- **Visible value** — Polished DOCX reports with executive summaries and remediation roadmaps
- **Conversion path** — Natural upsell into monthly monitoring, policy maintenance, staff training, and compliance support

### Target Audiences

| Role | Needs |
|------|-------|
| **Business Owner** | Plain-language risk overview, actionable next steps |
| **MTA Analyst** | Assessment creation, evidence capture, finding management |
| **MTA Reviewer** | Finding approval, report sign-off, quality control |
| **Demo Viewer** | Polished sample environment for sales presentations |

---

## Tech Stack

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Frontend** | Next.js 15 App Router, React 19, TypeScript | SSR, App Router, excellent DX |
| **Styling** | Tailwind CSS 4 | Utility-first, CSS-based config, tree-shaking |
| **Database** | Supabase PostgreSQL | Multi-tenant RLS, Auth, Storage, real-time |
| **Auth** | Supabase Auth + SSR | Built-in, Row Level Security integration |
| **Documents** | Node.js `docx` | Serverless-compatible buffer-only DOCX generation |
| **Charts** | Recharts | Lightweight React charting for dashboards |
| **Icons** | Lucide React | Clean, consistent SVG icon set |
| **Validation** | Zod | Type-safe runtime validation |
| **Scanner** | Python | Modular security check scripts |
| **Automation** | n8n | Workflow orchestration for reminders, retests, follow-ups |
| **Deployment** | Vercel + Supabase Cloud | Zero-config hosting, managed Postgres + Storage |

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│                 Next.js 15 App                   │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │  Public   │  │ Dashboard │  │  API Routes   │  │
│  │  Pages    │  │  Pages    │  │  (20 routes)   │  │
│  └──────────┘  └──────────┘  └───────┬───────┘  │
│                    │                  │          │
│              ┌─────┴─────┐    ┌──────┴──────┐   │
│              │ Components │    │  Lib/Services│  │
│              │ (22 files) │    │  (9 modules) │  │
│              └───────────┘    └──────┬───────┘  │
└─────────────────────────────────────┼──────────┘
                                      │
              ┌───────────────────────┼───────────┐
              │                       │           │
        ┌─────┴─────┐          ┌──────┴──────┐    │
        │  Supabase  │          │   Python    │    │
        │ PostgreSQL │          │  Scanners   │    │
        │ + Auth     │          │  (modular)  │    │
        │ + Storage  │          └─────────────┘    │
        └───────────┘                              │
              │                                    │
        ┌─────┴─────┐                              │
        │    n8n    │                              │
        │ Workflows │                              │
        └───────────┘                              │
```

### Key Design Decisions

- **Buffer-only DOCX generation** — No filesystem writes; compatible with serverless (Vercel)
- **Multi-tenant RLS** — Every tenant-scoped table has `organization_id` with row-level security
- **Role-based access** — 4 roles: `super_admin`, `analyst`, `reviewer`, `client_viewer`
- **Soft deletes** — `deleted_at` timestamp on mutable tables; excluded from queries
- **Demo mode** — `is_demo` flag on organizations; seeded sample environment
- **Tailwind v4 CSS config** — No `tailwind.config.ts`; all theme values in `globals.css`

---

## Project Structure

```
SecureStart/
├── app/
│   ├── (dashboard)/          # Protected app pages
│   │   ├── dashboard/        # Home — posture overview, quick stats, recent findings
│   │   ├── clients/          # Client portfolio + CRUD
│   │   ├── assessments/      # Assessment management
│   │   ├── assets/           # Asset inventory
│   │   ├── findings/         # Finding review + detail
│   │   ├── remediation/      # Remediation task tracking
│   │   ├── reports/          # Report generation + history
│   │   ├── compliance/       # Compliance mapping view
│   │   ├── settings/         # Organization settings
│   │   └── templates/        # Assessment template library
│   ├── (public)/             # Public/unauthenticated pages
│   │   ├── login/
│   │   ├── signup/
│   │   ├── forgot-password/
│   │   ├── reset-password/
│   │   └── demo/
│   └── api/                  # 20 REST API route handlers
│       ├── auth/             # login, logout, session, signup
│       ├── clients/          # CRUD
│       ├── assessments/      # CRUD + detail
│       ├── assets/           # CRUD
│       ├── findings/         # CRUD
│       ├── evidence/         # CRUD
│       ├── remediation/      # List + create
│       ├── reports/          # List + generate
│       ├── compliance/       # Compliance checks
│       ├── scoring/          # Risk scoring engine
│       ├── scan/             # Scan job trigger
│       ├── upload/           # File upload to Supabase Storage
│       └── webhooks/         # n8n/webhook receivers
├── components/
│   ├── ui/                   # 11 reusable UI primitives
│   ├── layout/               # Sidebar, Header
│   ├── dashboard/            # PostureBadge, ScoreChart, QuickStats, RecentFindings
│   └── forms/                # ClientForm, AssetForm, EvidenceUpload
├── lib/
│   ├── supabase/             # Client, server, middleware auth
│   ├── scanner/              # Orchestrator + Python scan runner
│   ├── scoring.ts            # Weighted risk scoring engine
│   ├── report-generator.ts   # DOCX report builder (895 lines)
│   ├── compliance.ts         # DPDP Act 2023 + IT Act 2000 mapper
│   └── utils.ts              # cn(), formatDate(), colors, helpers
├── supabase/
│   ├── migrations/           # Initial schema (17 tables, RLS, functions)
│   └── seed.sql              # 3 demo organizations with realistic data
├── n8n/workflows/            # n8n workflow templates (TypeScript + JSON)
├── types/database.ts         # Full TypeScript interfaces
├── middleware.ts              # Auth middleware (path-based protection)
└── DEPLOYMENT.md             # Full deployment guide
```

---

## Database Schema

17 tables with full RLS, 14 custom enums, 6 helper functions, 3 storage buckets.

| Table | Purpose |
|-------|---------|
| `organizations` | Multi-tenant orgs (incl. demo flag) |
| `profiles` | User profiles (linked to Supabase Auth) |
| `memberships` | Org-user membership with role |
| `client_profiles` | Client business details |
| `assessments` | Security assessments per client |
| `assets` | Digital asset inventory |
| `scan_jobs` | Scan run tracking |
| `scan_results` | Individual check results |
| `findings` | Security findings with severity/scoring |
| `evidence_items` | Uploaded evidence linked to findings |
| `remediation_tasks` | Action items with priority/status |
| `compliance_checks` | DPDP + IT Act compliance status |
| `report_exports` | Generated report history |
| `activity_logs` | Audit trail |
| `notifications` | User notifications |
| `templates` | Assessment templates by industry |
| `playbooks` | Reusable remediation playbooks |

### Key Enums

```sql
user_role, assessment_status, asset_type, asset_status, finding_status,
risk_severity, risk_posture, evidence_type, remediation_priority,
compliance_state, scan_status
```

---

## API Routes

| Method | Route | Description |
|--------|-------|-------------|
| `POST` | `/api/auth/login` | Supabase auth login |
| `POST` | `/api/auth/logout` | End session |
| `GET` | `/api/auth/session` | Get current session |
| `POST` | `/api/auth/signup` | Create user + profile |
| `GET/POST` | `/api/clients` | List / create clients |
| `GET/PUT/DELETE` | `/api/clients/[id]` | Single client CRUD |
| `GET/POST` | `/api/assessments` | List / create assessments |
| `GET/PUT/DELETE` | `/api/assessments/[id]` | Single assessment CRUD |
| `GET/POST` | `/api/assets` | List / create assets |
| `GET/PUT/DELETE` | `/api/assets/[id]` | Single asset CRUD |
| `GET` | `/api/findings` | List findings |
| `GET/PUT/DELETE` | `/api/findings/[id]` | Single finding CRUD |
| `GET` | `/api/evidence` | List evidence |
| `GET/DELETE` | `/api/evidence/[id]` | Single evidence |
| `GET/POST` | `/api/remediation` | List / create tasks |
| `GET` | `/api/reports` | List reports |
| `POST` | `/api/reports/generate` | Generate DOCX report |
| `GET` | `/api/compliance` | List compliance checks |
| `GET` | `/api/scoring` | Run scoring engine |
| `POST` | `/api/scan` | Trigger scan job |
| `POST` | `/api/upload` | Upload file to storage |
| `POST` | `/api/webhooks/assessment-completed` | Webhook receiver |

---

## Risk Scoring Model

SecureStart uses a weighted multi-factor scoring model:

| Factor | Weight | Description |
|--------|--------|-------------|
| **Exposure** | 25% | How exposed is the vulnerable asset? |
| **Impact** | 25% | Business damage if exploited |
| **Likelihood** | 20% | Probability of exploitation |
| **Control** | 15% | Existing security controls (inverse) |
| **Recovery** | 10% | Ability to recover from incident |
| **Compliance** | 5% | Regulatory/legal relevance |

**Formula:** `score = (E × 0.25 + I × 0.25 + L × 0.20 + C × 0.15 + R × 0.10 + Comp × 0.05) × 10`

**Posture bands:** 0–25 Green, 26–55 Amber, 56–100 Red

---

## Compliance Mapping

| Regulation | Coverage |
|------------|----------|
| **DPDP Act 2023** | Consent notice, purpose limitation, data minimization, retention, access control, breach notification |
| **IT Act 2000** | Reasonable security practices, sensitive personal data, cyber incident reporting |

All compliance checks are mapped in `lib/compliance.ts` and rendered in reports with status indicators.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.example .env.local

# 3. Set up Supabase
# - Create project at https://supabase.com
# - Run migrations: npm run db:migrate
# - Seed demo data: npm run db:seed

# 4. Start development server
npm run dev

# 5. Open http://localhost:3000
```

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type check |
| `npm run db:migrate` | Run Supabase migrations |
| `npm run db:seed` | Seed demo data |
| `npm run db:reset` | Reset database |

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (admin) |
| `NEXT_PUBLIC_APP_URL` | Application base URL |
| `NEXT_PUBLIC_APP_NAME` | Application name (SecureStart) |
| `NEXT_PUBLIC_MTA_UDYAM` | MTA Udyam registration number |
| `NEXT_PUBLIC_EVIDENCE_BUCKET` | Storage bucket for evidence files |
| `NEXT_PUBLIC_REPORTS_BUCKET` | Storage bucket for generated reports |
| `FEATURE_DEMO_MODE` | Enable/disable demo mode |

---

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the complete deployment guide covering:

- Vercel web app deployment
- Supabase project setup
- Database migrations
- Storage bucket configuration
- Environment variable setup
- Domain configuration
- Production checklist

---

## Roadmap

### MVP (Current)
- Client onboarding and asset inventory
- Assessment creation and finding management
- Risk scoring with Red/Amber/Green posture
- DOCX report generation (executive + full)
- Compliance mapping (DPDP Act 2023, IT Act 2000)
- Remediation planning and tracking
- Supabase auth with role-based access
- Demo mode with seeded sample data

### v1.1
- Automated scan runner integration
- Evidence upload and management
- Client viewer portal (limited access)
- Recurring assessment scheduling
- Email notifications and reminders (n8n)

### v2
- Multi-language support (Hindi)
- Payment gateway integration
- Public pricing and signup flow
- White-label reports for partners
- API for third-party integrations

---

## License

**Proprietary** — Manglam Technical Agency (MSME: UDYAM-RJ-15-0094091)

---

## Contact

**Manglam Technical Agency**  
Bikaner, Rajasthan, India  
[Website](https://manglamtechnicalagency.com)  
Empowering Your Digital Future
