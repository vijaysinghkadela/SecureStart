# SecureStart — Master Product Specification

> **Version:** 1.0.0  
> **Author:** Manglam Technical Agency (UDYAM-RJ-15-0094091)  
> **Status:** Production Ready  
> **Last Updated:** 2026-05-20

---

## 1. Product Summary

SecureStart is a cybersecurity starter platform for Indian small businesses. It enables MTA to assess, score, explain, and improve the cyber posture of clinics, coaching institutes, agencies, retailers, and MSMEs. The product delivers quick clarity, professional reporting, and a clear upsell path into monthly retainers.

### Value Proposition

- **For clients:** Know what's at risk, what to fix first, and how to improve — in plain language
- **For MTA:** Standardised, repeatable assessment workflow with polished deliverables
- **Business model:** Fixed-scope starter audit → recurring monthly monitoring → expanded services

---

## 2. Target Users

| User | Role | Access |
|------|------|--------|
| MTA Super Admin | Platform management, templates, all client data | Full |
| MTA Analyst | Create assessments, capture evidence, draft findings | Read/write own org |
| MTA Reviewer | Review/approve findings, sign off reports | Read/write + approve |
| Client Viewer | View dashboards, findings, remediation plan | Read-only own org |
| Demo Viewer | Pre-seeded sample environment | Public |

---

## 3. Business Problem

Small businesses in India face growing cyber risks but lack:
- Awareness of what systems and data they have
- Budget for enterprise security tools
- Technical staff to manage security
- Understanding of compliance requirements (DPDP Act 2023)

SecureStart solves this with a fixed-scope, affordable, professionally delivered assessment that produces actionable results.

---

## 4. Technology Stack

| Layer | Technology | Why |
|-------|------------|-----|
| Framework | Next.js 15 App Router | SSR, file-based routing, React 19 |
| Language | TypeScript 5.7 | Type safety, better DX |
| Styling | Tailwind CSS 4 | Utility-first, CSS-based config, tree-shaking |
| Database | Supabase PostgreSQL | Multi-tenant RLS, Auth, Storage |
| Auth | Supabase Auth + SSR | Built-in, RLS integration |
| Reports | Node.js `docx` | Serverless-compatible buffer output |
| Charts | Recharts | Lightweight React charting |
| Icons | Lucide React | Clean, consistent SVG icons |
| Validation | Zod | Runtime type safety |
| Scanner | Python | Modular security check scripts |
| Automation | n8n | Workflow orchestration |
| Infrastructure | Vercel + Supabase Cloud | Zero-config deployment |

---

## 5. System Architecture

```
┌──────────────────────────────────────────────────────┐
│                    Next.js 15 App                      │
│  ┌──────────┐  ┌───────────┐  ┌──────────────────┐   │
│  │  Public   │  │ Dashboard │  │   API Routes     │   │
│  │  Pages    │  │  Pages    │  │   (20 handlers)   │   │
│  └──────────┘  └───────────┘  └────────┬─────────┘   │
│         │              │                │             │
│    ┌────┴────┐   ┌─────┴──────┐  ┌─────┴──────┐      │
│    │Components│   │  Lib/Svc   │  │ Middleware │      │
│    │(22 files)│   │ (9 modules)│  │  (auth)    │      │
│    └─────────┘   └─────┬──────┘  └────────────┘      │
└─────────────────────────┼─────────────────────────────┘
                          │
              ┌───────────┼───────────┐
              │           │           │
        ┌─────┴────┐ ┌───┴────┐ ┌────┴────┐
        │ Supabase │ │ Python │ │  n8n    │
        │ Postgres │ │Scanner │ │Workflows│
        │ + Auth   │ │        │ │         │
        │ + Storage│ │        │ │         │
        └──────────┘ └────────┘ └─────────┘
```

### Key Design Decisions

- **Buffer-only DOCX** — No filesystem writes; fully serverless-compatible
- **Multi-tenant RLS** — organization_id on every tenant-scoped table
- **Role-based access** — 4 roles enforced at DB and app level
- **Soft deletes** — deleted_at on mutable tables
- **Demo mode** — is_demo flag on organizations
- **Tailwind v4 CSS config** — All theme values in globals.css

---

## 6. Database Schema

17 tables with full RLS, 14 custom enums, 6 helper functions, 3 storage buckets.

### 6.1 Enums

```sql
user_role:           super_admin | analyst | reviewer | client_viewer
assessment_status:   draft | in_progress | under_review | completed | archived
asset_type:          website | subdomain | email_domain | cloud_service | admin_account | device | endpoint | backup | application | network_device | database | api_endpoint
asset_status:        active | inactive | deprecated | unknown
finding_status:      open | in_progress | mitigated | accepted_risk | closed | false_positive
risk_severity:       critical | high | medium | low | informational
risk_posture:        red | amber | green
evidence_type:       screenshot | document | scan_output | note | policy_file | mfa_proof | backup_proof | access_review | communication
remediation_priority: immediate | this_month | this_quarter | ongoing
compliance_state:    compliant | partial | non_compliant | not_assessed
scan_status:         pending | running | completed | failed | cancelled
```

### 6.2 Tables

| # | Table | Scope | Purpose |
|---|-------|-------|---------|
| 1 | `organizations` | Global | Multi-tenant orgs with demo flag |
| 2 | `profiles` | Global | User profiles linked to auth.users |
| 3 | `memberships` | Org | Org-user membership with role |
| 4 | `client_profiles` | Org | Client business details |
| 5 | `assessments` | Org | Security assessments |
| 6 | `assets` | Org | Digital asset inventory |
| 7 | `scan_jobs` | Org | Scan run tracking |
| 8 | `scan_results` | Org | Individual check results |
| 9 | `findings` | Org | Security findings with scoring |
| 10 | `evidence_items` | Org | Evidence linked to findings |
| 11 | `remediation_tasks` | Org | Action items |
| 12 | `compliance_checks` | Org | DPDP + IT Act status |
| 13 | `report_exports` | Org | Generated report history |
| 14 | `activity_logs` | Org | Audit trail |
| 15 | `notifications` | Org | User notifications |
| 16 | `templates` | Global | Assessment templates |
| 17 | `playbooks` | Global | Reusable remediation playbooks |

### 6.3 Row-Level Security

All tenant-scoped tables have:
- `SELECT` — client_viewer and above
- `INSERT` — analyst and above
- `UPDATE` — analyst and above
- `DELETE` — reviewer and above

Non-tenant tables (templates, playbooks): read-only for all authenticated users.

Helper functions: `get_user_role()`, `is_super_admin()`, `tenant_access()`

---

## 7. User Journeys

### 7.1 Full Assessment Flow

1. **Onboard client** → Create client_profile with business details
2. **Create assessment** → Select template, set scope, assign analyst
3. **Add assets** → Register websites, domains, cloud services, endpoints
4. **Run checks** → Trigger automated scans + capture manual evidence
5. **Review findings** → Triage results, assign severity, write remediation
6. **Score risks** → Compute overall posture and per-finding scores
7. **Plan remediation** → Create tasks with priority, effort, owner, due date
8. **Generate report** → Produce DOCX with executive summary + full findings
9. **Deliver** → Share report with client, schedule review meeting
10. **Schedule retest** → Set next review date, trigger reminders

### 7.2 Client Viewer Journey

1. Login → See dashboard with posture overview
2. View findings → See open issues in plain language
3. Track remediation → See task progress and due dates
4. Download reports → Access generated report exports

### 7.3 Demo Journey

1. Visit demo page → See pre-seeded environment
2. Browse dashboard → Explore sample data, findings, reports
3. No login required → Publicly accessible showcase

---

## 8. API Routes

| Method | Route | Purpose |
|--------|-------|---------|
| POST | `/api/auth/login` | Authenticate user |
| POST | `/api/auth/logout` | End session |
| GET | `/api/auth/session` | Current session info |
| POST | `/api/auth/signup` | Register new user |
| GET/POST | `/api/clients` | List/create clients |
| GET/PUT/DELETE | `/api/clients/[id]` | Single client CRUD |
| GET/POST | `/api/assessments` | List/create assessments |
| GET/PUT/DELETE | `/api/assessments/[id]` | Single assessment CRUD |
| GET/POST | `/api/assets` | List/create assets |
| GET/PUT/DELETE | `/api/assets/[id]` | Single asset CRUD |
| GET | `/api/findings` | List findings |
| GET/PUT/DELETE | `/api/findings/[id]` | Single finding CRUD |
| GET | `/api/evidence` | List evidence |
| GET/DELETE | `/api/evidence/[id]` | Single evidence |
| GET/POST | `/api/remediation` | List/create tasks |
| GET | `/api/reports` | List reports |
| POST | `/api/reports/generate` | Generate DOCX report |
| GET | `/api/compliance` | List compliance checks |
| GET | `/api/scoring` | Run scoring engine |
| POST | `/api/scan` | Trigger scan job |
| POST | `/api/upload` | Upload file to storage |
| POST | `/api/webhooks/assessment-completed` | Webhook receiver |

---

## 9. Risk Scoring Model

### 9.1 Factor Weights

| Factor | Weight | Description |
|--------|--------|-------------|
| Exposure (E) | 25% | How exposed/reachable is the vulnerable asset? |
| Impact (I) | 25% | Business damage if exploited |
| Likelihood (L) | 20% | Probability of successful exploitation |
| Control (C) | 15% | Existing controls (higher = less risk) |
| Recovery (R) | 10% | Ability to detect and recover |
| Compliance (Comp) | 5% | Regulatory/legal relevance |

### 9.2 Formula

```
per_finding_score = (E × 0.25 + I × 0.25 + L × 0.20 + (10 - C) × 0.15 + (10 - R) × 0.10 + Comp × 0.05) × 10
overall_score = average of per_finding_scores
```

### 9.3 Severity Bands

| Score Range | Severity |
|-------------|----------|
| 0–25 | Low |
| 26–50 | Medium |
| 51–75 | High |
| 76–100 | Critical |

### 9.4 Posture Bands

| Score Range | Posture | Dashboard Color |
|-------------|---------|-----------------|
| 0–25 | Green | #16a34a |
| 26–55 | Amber | #d97706 |
| 56–100 | Red | #dc2626 |

---

## 10. Compliance Mapping

Maps findings to Indian privacy/security regulations:

### DPDP Act 2023 (6 checks)
1. Consent notice displayed to users
2. Purpose limitation documented
3. Data minimization practiced
4. Retention policy defined
5. Access controls implemented
6. Breach notification procedure ready

### IT Act 2000 (3 checks)
1. Reasonable security practices followed
2. Sensitive personal data protected
3. Cyber incident reporting mechanism in place

Each check has: standard, requirement, status (compliant/partial/non_compliant/not_assessed), notes, remediation guidance.

---

## 11. Remediation Planning

Tasks organised by priority:

| Priority | Description | Example Timeline |
|----------|-------------|-----------------|
| Immediate | Critical security gaps | Within 1 week |
| This Month | High priority fixes | Within 30 days |
| This Quarter | Medium-term improvements | Within 90 days |
| Ongoing | Continuous practices | Recurring |

Each task includes: title, description, priority, effort, assigned_to, due_date, status, dependencies.

---

## 12. Report Engine

### 12.1 Executive Summary
- Current risk level (Green/Amber/Red)
- Top 3 issues with business impact
- Quick wins (can fix in < 1 hour)
- Next steps and recommended retainer

### 12.2 Full Report Sections
1. Cover page (branded, MTA details)
2. Executive summary (plain language)
3. Scope and methodology
4. Asset inventory summary
5. Findings overview (table)
6. Detailed findings (per finding)
7. Risk score explanation
8. Remediation roadmap
9. Compliance mapping (DPDP + IT Act)
10. Incident response recommendations
11. Retest plan
12. Appendix / evidence references

### 12.3 Technical Implementation
- Node.js `docx` library
- Buffer-only output (no filesystem)
- Branded with MTA deep red palette
- Udyam number on footer
- All sections modular and composable

---

## 13. UI/UX Blueprint

### 13.1 Navigation Structure
```
Dashboard
├── Overview (posture, score, quick stats)
├── Recent findings
└── Quick actions

Clients
├── Client list (searchable table)
├── Create client
└── Client detail (info + assessments)

Assessments
├── Assessment list
├── Create assessment
└── Assessment detail (findings, tasks, compliance, assets)

Assets
├── Asset inventory (filterable table)
├── Add asset
└── Asset detail

Findings
├── Finding list (filterable by severity)
├── Finding detail (description, evidence, remediation)
└── Evidence upload

Remediation
├── Kanban-style priority view
└── Task detail

Reports
├── Report generation form
├── Generate DOCX
└── Report history

Compliance
├── DPDP Act checklist
├── IT Act checklist
└── Status overview

Settings
├── Organization profile
├── User management
└── Preferences

Templates
├── Template library
└── Template editor
```

### 13.2 Key Screens

**Dashboard:** Posture badge (large), score chart, 4 quick stat cards, recent findings list. Loading skeleton, empty state for no assessments.

**Client List:** Search bar, "New Client" button, table with name/industry/contact/status/posture. Row click navigates to detail.

**Assessment Detail:** Header with title/type/date + posture badge. Score card row (critical/high/medium/low). Tabbed view (findings/tasks/compliance/assets). Each tab has list with status indicators.

**Findings:** Severity filter bar (All/Critical/High/Medium/Low). Sortable table with severity pill, title, category, status, score. Row click to detail.

**Reports:** Assessment dropdown + Generate button. Report history table with download links.

---

## 14. Component Hierarchy

```
Layout
├── Sidebar (nav links, org switcher, logout)
├── Header (page title, description, actions)
└── Page content

UI Primitives (components/ui/)
├── Button (primary/secondary/ghost/danger, sm/md/lg)
├── Input (label, error, disabled)
├── Card (with CardHeader, CardContent, CardFooter)
├── Select (label, error, options)
├── Badge (default/success/warning/danger/info)
├── Modal (title, close, children)
├── Table (columns, data, keyField, onRowClick, emptyMessage)
├── Loading (spinner + message)
├── EmptyState (title, message, action)
├── SeverityPill (critical/high/medium/low/informational)
└── ComplianceBadge (compliant/partial/non_compliant/not_assessed)

Dashboard
├── PostureBadge (red/amber/green, score, size)
├── ScoreChart (recharts bar chart)
├── QuickStats (4 stat cards)
└── RecentFindings (5 latest findings)

Forms
├── ClientForm (company, industry, contact, address)
├── AssetForm (name, type, value, owner)
└── EvidenceUpload (file + description)
```

---

## 15. Role-Based Access Control

| Action | Super Admin | Analyst | Reviewer | Client Viewer |
|--------|-------------|---------|----------|---------------|
| View dashboard | All orgs | Own org | Own org | Own org |
| Create client | Yes | Yes | Yes | No |
| Edit client | Yes | Yes | Yes | No |
| Create assessment | Yes | Yes | Yes | No |
| Run scan | Yes | Yes | No | No |
| Create finding | Yes | Yes | Yes | No |
| Approve finding | Yes | No | Yes | No |
| Create remediation | Yes | Yes | Yes | No |
| Generate report | Yes | Yes | Yes | No |
| Export report | Yes | Yes | Yes | Yes |
| Manage templates | Yes | No | No | No |
| View compliance | All orgs | Own org | Own org | Own org |

---

## 16. Automation (n8n Workflows)

4 workflow templates included:

| Workflow | Trigger | Action |
|----------|---------|--------|
| Retest Reminder | Weekly (Mon 9 AM) | Email clients due for review within 30 days |
| Monthly Health Check | 1st of month | Generate + email monthly check report |
| Overdue Remediation | Daily (8 AM weekdays) | Alert on overdue remediation tasks |
| Post-Assessment Upsell | Webhook (completed) | Create task if posture is RED |

---

## 17. MVP Scope

**Included:**
- Client onboarding and asset inventory
- Assessment creation and finding management
- Risk scoring (Red/Amber/Green)
- DOCX report generation (executive + full)
- Compliance mapping (DPDP Act 2023, IT Act 2000)
- Remediation planning and tracking
- Supabase auth with RBAC
- Demo mode with seeded data
- n8n workflow templates

**Not included in MVP:**
- Automated scanner execution
- Payment gateway
- Multi-language support
- White-label reports
- Public signup flow

---

## 18. v1.1 Scope

- Automated scan runner integration (Python)
- Evidence upload with file storage
- Client viewer portal (limited access)
- Email notifications (n8n + SMTP)
- Recurring assessment scheduling
- Dashboard filtering by date range

---

## 19. v2 Scope

- Multi-language support (Hindi)
- Payment gateway (Razorpay)
- Public pricing page + self-service signup
- White-label reports for partners
- Public REST API for third-party integrations
- Advanced analytics and trend graphs
- Mobile-responsive PWA

---

## 20. Deployment Plan

### Environment Variables
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_APP_NAME=SecureStart
NEXT_PUBLIC_MTA_UDYAM=UDYAM-RJ-15-0094091
NEXT_PUBLIC_EVIDENCE_BUCKET=evidence_files
NEXT_PUBLIC_REPORTS_BUCKET=report_exports
FEATURE_DEMO_MODE=true
```

### Steps
1. Create Supabase project
2. Run migrations: `npm run db:migrate`
3. Seed demo data: `npm run db:seed`
4. Configure storage buckets
5. Deploy to Vercel (connect repo, set env vars)
6. Configure domain + SSL
7. Test full workflow with demo tenant

---

## 21. Security Considerations

- All database access through RLS (no bypass except service_role for admin operations)
- Auth via Supabase SSR (HTTP-only cookies)
- File uploads scanned by Supabase Storage policies
- API routes protected by middleware auth check
- Soft deletes prevent accidental data loss
- Activity logging for audit trail
- Rate limiting on auth endpoints (via Supabase)

---

## 22. Starter Code Architecture

### Key Modules

| Module | Lines | Purpose |
|--------|-------|---------|
| `lib/scoring.ts` | 108 | Weighted risk scoring engine |
| `lib/report-generator.ts` | 895 | Full DOCX report builder |
| `lib/compliance.ts` | 127 | DPDP + IT Act mapper |
| `lib/utils.ts` | 56 | Helpers (cn, format, colors) |
| `lib/supabase/server.ts` | 41 | Server + admin Supabase clients |
| `lib/supabase/middleware.ts` | 57 | Auth middleware |
| `lib/supabase/client.ts` | 8 | Browser Supabase client |
| `lib/scanner/orchestrator.ts` | — | Scan job manager |
| `lib/scanner/scan-runner.py` | — | Python security scanner |
| `supabase/migrations/00001_initial_schema.sql` | 697 | Full database schema |
| `supabase/seed.sql` | 96 | Demo data seeding |
| `types/database.ts` | 274 | TypeScript interfaces |

---

## 23. File Inventory

```
Total: ~88 files (excluding node_modules)

Pages:          20 page.tsx files
API Routes:     20 route.ts files
Layouts:        3 layout.tsx files
Components:     22 TSX component files
Lib modules:    9 TypeScript/Python files
SQL files:      2 (migration + seed)
Types:          1 (database.ts)
Config:         7 config files
n8n:            1 TypeScript + 4 JSON workflow files
```

---

## 24. Final Implementation Checklist

- [ ] Supabase project created and configured
- [ ] Database migrations applied
- [ ] Seed data loaded
- [ ] Storage buckets created (evidence_files, report_exports, client_uploads)
- [ ] Auth providers configured (email/password)
- [ ] Environment variables set in Vercel
- [ ] Application builds successfully (`npm run build`)
- [ ] TypeScript compiles with zero errors (`npx tsc --noEmit`)
- [ ] ESLint passes (`npm run lint`)
- [ ] Demo tenant loads with sample data
- [ ] Login/registration flow works
- [ ] Assessment creation flow works
- [ ] Finding creation and scoring works
- [ ] Report generation produces valid DOCX
- [ ] Compliance checks display correctly
- [ ] Remediation tasks create and update
- [ ] n8n workflows import and trigger
- [ ] Client viewer can access own data only
- [ ] Mobile-responsive layout verified
- [ ] Favicon and meta tags present
- [ ] README and DEPLOYMENT docs complete
