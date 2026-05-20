# SecureStart — Deployment Guide

> Manglam Technical Agency | UDYAM-RJ-15-0094091

---

## Prerequisites

- Node.js 20+
- Supabase project (free tier sufficient for MVP)
- Vercel account
- n8n instance (optional, for automation)
- Git

---

## 1. Local Development

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Edit .env.local with your Supabase credentials
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Start dev server
npm run dev
```

## 2. Database Setup

```bash
# Install Supabase CLI
npm install -g supabase

# Link to your Supabase project
supabase link --project-ref your-project-ref

# Push migrations
supabase db push

# Load seed data (for demo mode)
psql $DATABASE_URL -f supabase/seed.sql
```

### Manual migration (if Supabase CLI is unavailable):
1. Open your Supabase project SQL Editor
2. Copy contents of `supabase/migrations/00001_initial_schema.sql`
3. Execute
4. Copy and execute `supabase/seed.sql`

## 3. Storage Buckets

Create these Supabase Storage buckets:
- `evidence_files` (private — for analyst uploads)
- `report_exports` (public — for generated reports)
- `client_uploads` (private — for client-submitted files)

Apply RLS policies from the migration file.

## 4. Auth Configuration

In Supabase Dashboard → Authentication → Settings:
- Enable Email/Password sign-in
- Disable "Confirm email" for MVP (or enable for production)
- Set Site URL to `https://your-app.vercel.app`
- Configure redirect URLs

Create an initial super admin:
```sql
-- In Supabase SQL Editor
INSERT INTO auth.users (email, password_hash) VALUES ('admin@mta.agency', '...');
INSERT INTO profiles (id, email, full_name, default_role) VALUES ('...', 'admin@mta.agency', 'MTA Admin', 'super_admin');
INSERT INTO organizations (name, slug) VALUES ('Manglam Technical Agency', 'mta');
INSERT INTO memberships (organization_id, profile_id, role) VALUES ('...', '...', 'super_admin');
```

## 5. Vercel Deployment

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### Environment Variables (Vercel)
Set these in Vercel project → Settings → Environment Variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_ENABLE_DEMO=true`

## 6. n8n Setup (Optional)

1. Deploy n8n (cloud or self-hosted)
2. Import workflow JSON templates from `n8n/workflows/`
3. Configure webhook URLs pointing to your app
4. Set SMTP credentials in n8n for email notifications

Workflows included:
- Retest Reminder (weekly cron)
- Monthly Health Check (monthly cron)
- Overdue Remediation Alert (daily)
- Post-Assessment Upsell (webhook)

## 7. Post-Deployment Checklist

### Must Do
- [ ] Verify Supabase connection
- [ ] Test auth flow (login/logout)
- [ ] Test demo mode at `/demo`
- [ ] Verify RLS with test users per role
- [ ] Generate a sample report (DOCX)
- [ ] Test file upload to storage buckets

### Security
- [ ] RLS policies tested for all roles
- [ ] Storage bucket policies locked down
- [ ] Environment variables kept secret (no .env in git)
- [ ] CORS configured if needed

### Monitoring
- [ ] Supabase database logging enabled
- [ ] Error tracking (optional: Sentry)
- [ ] Uptime monitoring on Vercel

## 8. Production Checklist

- [ ] Custom domain configured on Vercel
- [ ] SSL certificate active
- [ ] SMTP configured for transactional emails
- [ ] Backup strategy for Supabase DB
- [ ] Rate limiting on API routes (optional)
- [ ] Content Security Policy headers configured

## 9. Environment Configuration

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Service role (server-side only) |
| `NEXT_PUBLIC_APP_URL` | Yes | App base URL |
| `NEXT_PUBLIC_APP_NAME` | No | App display name (default: SecureStart) |
| `NEXT_PUBLIC_MTA_UDYAM` | No | Udyam number (default: UDYAM-RJ-15-0094091) |
| `NEXT_PUBLIC_ENABLE_DEMO` | No | Show demo mode (default: true) |
| `SMTP_HOST` | No | SMTP server for emails |
| `SMTP_PORT` | No | SMTP port (default: 587) |
| `SMTP_USER` | No | SMTP username |
| `SMTP_PASS` | No | SMTP password |

## 10. Architecture Diagram

```
User ──► Vercel (Next.js 15) ──► Supabase (Postgres + Auth + Storage)
                                     │
                                     ├── RLS: Organization-scoped
                                     ├── Buckets: evidence_files, report_exports
                                     └── Auth: Email/password + role
                                              │
                                              └── Roles: super_admin, analyst, reviewer, client_viewer

n8n (cron/webhook) ──► App API ──► Email notifications
```

## 11. Troubleshooting

| Problem | Solution |
|---------|----------|
| Auth not working | Check Supabase Auth settings, verify redirect URLs |
| RLS blocking CRUD | Check membership table, ensure user has active role |
| Storage upload fails | Verify bucket exists and RLS allows INSERT |
| Report generation fails | Check `docx` dependency, verify all data relationships |
| Demo data not loading | Run seed.sql, verify organization has `is_demo=true` |

---

*Deployment guide v1.0 — Updated for SecureStart MVP*
