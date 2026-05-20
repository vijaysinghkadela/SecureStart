-- ============================================================================
-- SecureStart — Initial Schema
-- Manglam Technical Agency | UDYAM-RJ-15-0094091
-- ============================================================================

-- 0. Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. ENUMS
-- ============================================================================
CREATE TYPE user_role AS ENUM ('super_admin', 'analyst', 'reviewer', 'client_viewer');
CREATE TYPE assessment_status AS ENUM ('draft', 'in_progress', 'under_review', 'completed', 'archived');
CREATE TYPE asset_type AS ENUM ('website', 'subdomain', 'email_domain', 'cloud_service', 'admin_account', 'device', 'endpoint', 'backup', 'application', 'network_device', 'database', 'api_endpoint');
CREATE TYPE asset_status AS ENUM ('active', 'inactive', 'deprecated', 'unknown');
CREATE TYPE finding_status AS ENUM ('open', 'in_progress', 'mitigated', 'accepted_risk', 'closed', 'false_positive');
CREATE TYPE risk_severity AS ENUM ('critical', 'high', 'medium', 'low', 'informational');
CREATE TYPE risk_posture AS ENUM ('red', 'amber', 'green');
CREATE TYPE evidence_type AS ENUM ('screenshot', 'document', 'scan_output', 'note', 'policy_file', 'mfa_proof', 'backup_proof', 'access_review', 'communication');
CREATE TYPE remediation_priority AS ENUM ('immediate', 'this_month', 'this_quarter', 'ongoing');
CREATE TYPE compliance_state AS ENUM ('compliant', 'partial', 'non_compliant', 'not_assessed');
CREATE TYPE scan_status AS ENUM ('pending', 'running', 'completed', 'failed', 'cancelled');

-- ============================================================================
-- 2. CORE TABLES
-- ============================================================================

-- 2.1 organizations
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    is_demo BOOLEAN NOT NULL DEFAULT false,
    subscription_tier VARCHAR(50) DEFAULT 'free',
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ
);
CREATE INDEX idx_organizations_slug ON organizations(slug);
CREATE INDEX idx_organizations_is_demo ON organizations(is_demo);

-- 2.2 profiles
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    full_name VARCHAR(200),
    avatar_url TEXT,
    phone VARCHAR(20),
    default_role user_role NOT NULL DEFAULT 'analyst',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_profiles_email ON profiles(email);

-- 2.3 memberships
CREATE TABLE memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'analyst',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ,
    UNIQUE(organization_id, profile_id)
);
CREATE INDEX idx_memberships_org ON memberships(organization_id);
CREATE INDEX idx_memberships_profile ON memberships(profile_id);

-- 2.4 client_profiles
CREATE TABLE client_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    business_name VARCHAR(200) NOT NULL,
    contact_person VARCHAR(200),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(20),
    industry VARCHAR(100),
    business_size VARCHAR(50),
    location_city VARCHAR(100),
    location_state VARCHAR(100) DEFAULT 'Rajasthan',
    website_url TEXT,
    handles_personal_data BOOLEAN DEFAULT false,
    uses_cloud_tools BOOLEAN DEFAULT false,
    has_website BOOLEAN DEFAULT false,
    uses_email_hosting BOOLEAN DEFAULT false,
    processes_payments BOOLEAN DEFAULT false,
    stores_sensitive_data BOOLEAN DEFAULT false,
    notes TEXT,
    tags TEXT[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ
);
CREATE INDEX idx_client_profiles_org ON client_profiles(organization_id);
CREATE INDEX idx_client_profiles_industry ON client_profiles(industry);

-- 2.5 templates
CREATE TABLE templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    industry_focus VARCHAR(100),
    category VARCHAR(100),
    config JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ
);
CREATE INDEX idx_templates_industry ON templates(industry_focus);

-- 2.6 assessments
CREATE TABLE assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    client_profile_id UUID NOT NULL REFERENCES client_profiles(id) ON DELETE CASCADE,
    template_id UUID REFERENCES templates(id) ON DELETE SET NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status assessment_status NOT NULL DEFAULT 'draft',
    scope_notes TEXT,
    assessment_date DATE,
    review_date DATE,
    next_review_date DATE,
    overall_score NUMERIC(5,2),
    overall_posture risk_posture,
    critical_count INTEGER DEFAULT 0,
    high_count INTEGER DEFAULT 0,
    medium_count INTEGER DEFAULT 0,
    low_count INTEGER DEFAULT 0,
    evidence_count INTEGER DEFAULT 0,
    task_count INTEGER DEFAULT 0,
    completed_task_count INTEGER DEFAULT 0,
    created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ
);
CREATE INDEX idx_assessments_org ON assessments(organization_id);
CREATE INDEX idx_assessments_client ON assessments(client_profile_id);
CREATE INDEX idx_assessments_status ON assessments(status);

-- 2.7 assets
CREATE TABLE assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    assessment_id UUID REFERENCES assessments(id) ON DELETE SET NULL,
    asset_type asset_type NOT NULL,
    name VARCHAR(300) NOT NULL,
    value TEXT,
    owner VARCHAR(200),
    status asset_status NOT NULL DEFAULT 'active',
    exposure VARCHAR(50),
    confidence VARCHAR(20),
    source VARCHAR(100),
    notes TEXT,
    tags TEXT[],
    metadata JSONB DEFAULT '{}',
    last_seen_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ
);
CREATE INDEX idx_assets_org ON assets(organization_id);
CREATE INDEX idx_assets_assessment ON assets(assessment_id);
CREATE INDEX idx_assets_type ON assets(asset_type);

-- 2.8 scan_jobs
CREATE TABLE scan_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    assessment_id UUID REFERENCES assessments(id) ON DELETE SET NULL,
    scan_type VARCHAR(100) NOT NULL,
    status scan_status NOT NULL DEFAULT 'pending',
    config JSONB DEFAULT '{}',
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    error_log TEXT,
    result_summary JSONB DEFAULT '{}',
    created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_scan_jobs_assessment ON scan_jobs(assessment_id);
CREATE INDEX idx_scan_jobs_status ON scan_jobs(status);

-- 2.9 scan_results
CREATE TABLE scan_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    scan_job_id UUID NOT NULL REFERENCES scan_jobs(id) ON DELETE CASCADE,
    asset_id UUID REFERENCES assets(id) ON DELETE SET NULL,
    check_name VARCHAR(200) NOT NULL,
    result_status VARCHAR(50) NOT NULL,
    result_data JSONB DEFAULT '{}',
    raw_output TEXT,
    severity risk_severity,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_scan_results_job ON scan_results(scan_job_id);

-- 2.10 findings
CREATE TABLE findings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    asset_id UUID REFERENCES assets(id) ON DELETE SET NULL,
    scan_result_id UUID REFERENCES scan_results(id) ON DELETE SET NULL,
    title VARCHAR(300) NOT NULL,
    category VARCHAR(100),
    description TEXT,
    severity risk_severity NOT NULL DEFAULT 'medium',
    status finding_status NOT NULL DEFAULT 'open',
    score NUMERIC(5,2),
    exposure_score INTEGER CHECK (exposure_score >= 1 AND exposure_score <= 10),
    impact_score INTEGER CHECK (impact_score >= 1 AND impact_score <= 10),
    likelihood_score INTEGER CHECK (likelihood_score >= 1 AND likelihood_score <= 10),
    control_score INTEGER CHECK (control_score >= 1 AND control_score <= 10),
    recovery_score INTEGER CHECK (recovery_score >= 1 AND recovery_score <= 10),
    compliance_score INTEGER CHECK (compliance_score >= 1 AND compliance_score <= 10),
    business_impact TEXT,
    remediation_guidance TEXT,
    references TEXT[],
    created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
    due_date DATE,
    mitigated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ
);
CREATE INDEX idx_findings_assessment ON findings(assessment_id);
CREATE INDEX idx_findings_severity ON findings(severity);
CREATE INDEX idx_findings_status ON findings(status);
CREATE INDEX idx_findings_category ON findings(category);

-- 2.11 evidence_items
CREATE TABLE evidence_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    finding_id UUID NOT NULL REFERENCES findings(id) ON DELETE CASCADE,
    evidence_type evidence_type NOT NULL DEFAULT 'note',
    title VARCHAR(300) NOT NULL,
    description TEXT,
    file_path TEXT,
    file_type VARCHAR(50),
    file_size INTEGER,
    notes TEXT,
    captured_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    captured_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_evidence_finding ON evidence_items(finding_id);

-- 2.12 remediation_tasks
CREATE TABLE remediation_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    finding_id UUID REFERENCES findings(id) ON DELETE SET NULL,
    title VARCHAR(300) NOT NULL,
    description TEXT,
    priority remediation_priority NOT NULL DEFAULT 'this_month',
    status finding_status NOT NULL DEFAULT 'open',
    effort VARCHAR(50),
    assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
    due_date DATE,
    completed_at TIMESTAMPTZ,
    notes TEXT,
    retest_required BOOLEAN DEFAULT true,
    retest_passed BOOLEAN,
    created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ
);
CREATE INDEX idx_remediation_assessment ON remediation_tasks(assessment_id);
CREATE INDEX idx_remediation_priority ON remediation_tasks(priority);
CREATE INDEX idx_remediation_status ON remediation_tasks(status);

-- 2.13 compliance_checks
CREATE TABLE compliance_checks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    framework VARCHAR(50) NOT NULL,
    check_id VARCHAR(100) NOT NULL,
    title VARCHAR(300) NOT NULL,
    description TEXT,
    status compliance_state NOT NULL DEFAULT 'not_assessed',
    notes TEXT,
    evidence_refs TEXT[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(assessment_id, framework, check_id)
);
CREATE INDEX idx_compliance_assessment ON compliance_checks(assessment_id);
CREATE INDEX idx_compliance_framework ON compliance_checks(framework);

-- 2.14 report_exports
CREATE TABLE report_exports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    report_type VARCHAR(50) NOT NULL DEFAULT 'full',
    format VARCHAR(20) NOT NULL DEFAULT 'docx',
    file_path TEXT,
    file_size INTEGER,
    status VARCHAR(50) NOT NULL DEFAULT 'generating',
    config JSONB DEFAULT '{}',
    generated_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_reports_assessment ON report_exports(assessment_id);

-- 2.15 activity_logs
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    profile_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    details JSONB DEFAULT '{}',
    ip_address VARCHAR(45),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_activity_org ON activity_logs(organization_id);
CREATE INDEX idx_activity_created ON activity_logs(created_at DESC);

-- 2.16 notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    title VARCHAR(300) NOT NULL,
    body TEXT,
    type VARCHAR(50) DEFAULT 'info',
    is_read BOOLEAN NOT NULL DEFAULT false,
    link TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_profile ON notifications(profile_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);

-- 2.17 playbooks
CREATE TABLE playbooks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
    title VARCHAR(300) NOT NULL,
    category VARCHAR(100),
    summary TEXT,
    steps JSONB NOT NULL DEFAULT '[]',
    effort VARCHAR(50),
    tools_required TEXT[],
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ
);

-- ============================================================================
-- 3. FUNCTIONS
-- ============================================================================

-- 3.1 Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_organizations_updated_at
    BEFORE UPDATE ON organizations FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_memberships_updated_at
    BEFORE UPDATE ON memberships FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_client_profiles_updated_at
    BEFORE UPDATE ON client_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_assessments_updated_at
    BEFORE UPDATE ON assessments FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_assets_updated_at
    BEFORE UPDATE ON assets FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_findings_updated_at
    BEFORE UPDATE ON findings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_remediation_tasks_updated_at
    BEFORE UPDATE ON remediation_tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_compliance_checks_updated_at
    BEFORE UPDATE ON compliance_checks FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_templates_updated_at
    BEFORE UPDATE ON templates FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_playbooks_updated_at
    BEFORE UPDATE ON playbooks FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 3.2 Calculate assessment summary
CREATE OR REPLACE FUNCTION calculate_assessment_scores(assessment_uuid UUID)
RETURNS void AS $$
DECLARE
    total NUMERIC;
    crit INTEGER;
    high INTEGER;
    med INTEGER;
    low INTEGER;
    avg_score NUMERIC;
    posture risk_posture;
BEGIN
    SELECT COUNT(*) FILTER (WHERE severity = 'critical'),
           COUNT(*) FILTER (WHERE severity = 'high'),
           COUNT(*) FILTER (WHERE severity = 'medium'),
           COUNT(*) FILTER (WHERE severity = 'low'),
           AVG(score)
    INTO crit, high, med, low, avg_score
    FROM findings
    WHERE assessment_id = assessment_uuid
      AND deleted_at IS NULL
      AND status NOT IN ('false_positive', 'closed');

    IF avg_score IS NULL THEN
        avg_score := 0;
    END IF;

    IF avg_score <= 25 THEN posture := 'green';
    ELSIF avg_score <= 55 THEN posture := 'amber';
    ELSE posture := 'red';
    END IF;

    UPDATE assessments
    SET overall_score = avg_score,
        overall_posture = posture,
        critical_count = crit,
        high_count = high,
        medium_count = med,
        low_count = low,
        evidence_count = (SELECT COUNT(*) FROM evidence_items e
                          JOIN findings f ON e.finding_id = f.id
                          WHERE f.assessment_id = assessment_uuid),
        task_count = (SELECT COUNT(*) FROM remediation_tasks
                      WHERE assessment_id = assessment_uuid AND deleted_at IS NULL),
        completed_task_count = (SELECT COUNT(*) FROM remediation_tasks
                                WHERE assessment_id = assessment_uuid
                                  AND deleted_at IS NULL
                                  AND status IN ('closed', 'mitigated'))
    WHERE id = assessment_uuid;
END;
$$ LANGUAGE plpgsql;

-- 3.3 Log activity trigger
CREATE OR REPLACE FUNCTION log_activity()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO activity_logs (organization_id, profile_id, action, entity_type, entity_id, details)
    VALUES (
        NEW.organization_id,
        NEW.created_by,
        TG_OP,
        TG_TABLE_NAME,
        NEW.id,
        row_to_json(NEW)::jsonb
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 4. ROW LEVEL SECURITY
-- ============================================================================

-- Enable RLS on all tenant-scoped tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE scan_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE scan_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE findings ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE remediation_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_exports ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE playbooks ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user's role for an org
CREATE OR REPLACE FUNCTION get_user_role(org_id UUID)
RETURNS user_role AS $$
DECLARE
    role user_role;
BEGIN
    SELECT m.role INTO role
    FROM memberships m
    WHERE m.profile_id = auth.uid()
      AND m.organization_id = org_id
      AND m.is_active = true
      AND m.deleted_at IS NULL;
    RETURN role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS: super_admin bypass
CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM memberships m
        WHERE m.profile_id = auth.uid()
          AND m.role = 'super_admin'
          AND m.is_active = true
          AND m.deleted_at IS NULL
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Organizations: only super_admin can CRUD
CREATE POLICY org_super_admin ON organizations
    FOR ALL TO authenticated
    USING (is_super_admin())
    WITH CHECK (is_super_admin());

CREATE POLICY org_select_own ON organizations
    FOR SELECT TO authenticated
    USING (id IN (
        SELECT organization_id FROM memberships
        WHERE profile_id = auth.uid() AND is_active = true AND deleted_at IS NULL
    ));

-- Generic tenant-scoped policy template
-- Applied to: client_profiles, assessments, assets, scan_jobs, scan_results,
-- findings, evidence_items, remediation_tasks, compliance_checks, report_exports,
-- activity_logs, notifications
CREATE OR REPLACE FUNCTION tenant_access(org_id UUID, required_level user_role DEFAULT 'client_viewer')
RETURNS BOOLEAN AS $$
DECLARE
    user_role_val user_role;
BEGIN
    IF is_super_admin() THEN RETURN true; END IF;
    user_role_val := get_user_role(org_id);
    IF user_role_val IS NULL THEN RETURN false; END IF;
    IF required_level = 'client_viewer' THEN RETURN true; END IF;
    IF required_level = 'analyst' AND user_role_val IN ('analyst', 'reviewer', 'super_admin') THEN RETURN true; END IF;
    IF required_level = 'reviewer' AND user_role_val IN ('reviewer', 'super_admin') THEN RETURN true; END IF;
    RETURN false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply tenant RLS policies for each table

-- client_profiles
CREATE POLICY cp_select ON client_profiles FOR SELECT TO authenticated
    USING (tenant_access(organization_id, 'client_viewer'));
CREATE POLICY cp_insert ON client_profiles FOR INSERT TO authenticated
    WITH CHECK (tenant_access(organization_id, 'analyst'));
CREATE POLICY cp_update ON client_profiles FOR UPDATE TO authenticated
    USING (tenant_access(organization_id, 'analyst'))
    WITH CHECK (tenant_access(organization_id, 'analyst'));
CREATE POLICY cp_delete ON client_profiles FOR DELETE TO authenticated
    USING (tenant_access(organization_id, 'reviewer'));

-- assessments
CREATE POLICY a_select ON assessments FOR SELECT TO authenticated
    USING (tenant_access(organization_id, 'client_viewer'));
CREATE POLICY a_insert ON assessments FOR INSERT TO authenticated
    WITH CHECK (tenant_access(organization_id, 'analyst'));
CREATE POLICY a_update ON assessments FOR UPDATE TO authenticated
    USING (tenant_access(organization_id, 'analyst'))
    WITH CHECK (tenant_access(organization_id, 'analyst'));
CREATE POLICY a_delete ON assessments FOR DELETE TO authenticated
    USING (tenant_access(organization_id, 'reviewer'));

-- assets
CREATE POLICY as_select ON assets FOR SELECT TO authenticated
    USING (tenant_access(organization_id, 'client_viewer'));
CREATE POLICY as_insert ON assets FOR INSERT TO authenticated
    WITH CHECK (tenant_access(organization_id, 'analyst'));
CREATE POLICY as_update ON assets FOR UPDATE TO authenticated
    USING (tenant_access(organization_id, 'analyst'))
    WITH CHECK (tenant_access(organization_id, 'analyst'));
CREATE POLICY as_delete ON assets FOR DELETE TO authenticated
    USING (tenant_access(organization_id, 'reviewer'));

-- findings
CREATE POLICY f_select ON findings FOR SELECT TO authenticated
    USING (tenant_access(organization_id, 'client_viewer'));
CREATE POLICY f_insert ON findings FOR INSERT TO authenticated
    WITH CHECK (tenant_access(organization_id, 'analyst'));
CREATE POLICY f_update ON findings FOR UPDATE TO authenticated
    USING (tenant_access(organization_id, 'analyst'))
    WITH CHECK (tenant_access(organization_id, 'analyst'));
CREATE POLICY f_delete ON findings FOR DELETE TO authenticated
    USING (tenant_access(organization_id, 'reviewer'));

-- evidence_items
CREATE POLICY e_select ON evidence_items FOR SELECT TO authenticated
    USING (tenant_access(organization_id, 'client_viewer'));
CREATE POLICY e_insert ON evidence_items FOR INSERT TO authenticated
    WITH CHECK (tenant_access(organization_id, 'analyst'));
CREATE POLICY e_delete ON evidence_items FOR DELETE TO authenticated
    USING (tenant_access(organization_id, 'analyst'));

-- remediation_tasks
CREATE POLICY r_select ON remediation_tasks FOR SELECT TO authenticated
    USING (tenant_access(organization_id, 'client_viewer'));
CREATE POLICY r_insert ON remediation_tasks FOR INSERT TO authenticated
    WITH CHECK (tenant_access(organization_id, 'analyst'));
CREATE POLICY r_update ON remediation_tasks FOR UPDATE TO authenticated
    USING (tenant_access(organization_id, 'analyst'))
    WITH CHECK (tenant_access(organization_id, 'analyst'));
CREATE POLICY r_delete ON remediation_tasks FOR DELETE TO authenticated
    USING (tenant_access(organization_id, 'reviewer'));

-- compliance_checks
CREATE POLICY cc_select ON compliance_checks FOR SELECT TO authenticated
    USING (tenant_access(organization_id, 'client_viewer'));
CREATE POLICY cc_insert ON compliance_checks FOR INSERT TO authenticated
    WITH CHECK (tenant_access(organization_id, 'analyst'));
CREATE POLICY cc_update ON compliance_checks FOR UPDATE TO authenticated
    USING (tenant_access(organization_id, 'analyst'))
    WITH CHECK (tenant_access(organization_id, 'analyst'));

-- report_exports
CREATE POLICY re_select ON report_exports FOR SELECT TO authenticated
    USING (tenant_access(organization_id, 'client_viewer'));
CREATE POLICY re_insert ON report_exports FOR INSERT TO authenticated
    WITH CHECK (tenant_access(organization_id, 'analyst'));
CREATE POLICY re_update ON report_exports FOR UPDATE TO authenticated
    USING (tenant_access(organization_id, 'analyst'))
    WITH CHECK (tenant_access(organization_id, 'analyst'));

-- scan_jobs & scan_results
CREATE POLICY sj_select ON scan_jobs FOR SELECT TO authenticated
    USING (tenant_access(organization_id, 'analyst'));
CREATE POLICY sj_insert ON scan_jobs FOR INSERT TO authenticated
    WITH CHECK (tenant_access(organization_id, 'analyst'));
CREATE POLICY sr_select ON scan_results FOR SELECT TO authenticated
    USING (tenant_access(organization_id, 'analyst'));
CREATE POLICY sr_insert ON scan_results FOR INSERT TO authenticated
    WITH CHECK (tenant_access(organization_id, 'analyst'));

-- activity_logs
CREATE POLICY al_select ON activity_logs FOR SELECT TO authenticated
    USING (tenant_access(organization_id, 'analyst'));
CREATE POLICY al_insert ON activity_logs FOR INSERT TO authenticated
    WITH CHECK (tenant_access(organization_id, 'analyst'));

-- notifications
CREATE POLICY n_select ON notifications FOR SELECT TO authenticated
    USING (profile_id = auth.uid());
CREATE POLICY n_update ON notifications FOR UPDATE TO authenticated
    USING (profile_id = auth.uid())
    WITH CHECK (profile_id = auth.uid());

-- templates & playbooks (non-tenant, shared)
CREATE POLICY t_select ON templates FOR SELECT TO authenticated
    USING (true);
CREATE POLICY p_select ON playbooks FOR SELECT TO authenticated
    USING (true);

-- ============================================================================
-- 5. STORAGE BUCKETS
-- ============================================================================

INSERT INTO storage.buckets (id, name, public) VALUES
    ('evidence_files', 'Evidence Files', false),
    ('report_exports', 'Report Exports', true),
    ('client_uploads', 'Client Uploads', false)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 6. DEFAULT DATA
-- ============================================================================

-- Default assessment templates
INSERT INTO templates (name, description, industry_focus, category, config) VALUES
('Clinic Security Baseline', 'Security assessment for clinics and healthcare practices handling patient data', 'Healthcare', 'industry', '{"sections": ["access_control", "data_protection", "backup", "device_security", "staff_awareness"]}'::jsonb),
('Coaching Institute Audit', 'Cybersecurity review for coaching centers and educational institutes', 'Education', 'industry', '{"sections": ["web_security", "data_handling", "access_control", "backup", "payment_security"]}'::jsonb),
('Retail & E-commerce Baseline', 'Security check for retail stores, online shops, and local merchants', 'Retail', 'industry', '{"sections": ["payment_security", "web_security", "data_protection", "device_security"]}'::jsonb),
('Service Agency Essentials', 'Security audit for local service agencies, consultants, and freelancers', 'Services', 'industry', '{"sections": ["access_control", "data_handling", "backup", "email_security", "device_security"]}'::jsonb),
('Gym & Fitness Center Check', 'Cybersecurity review for gyms, fitness centers, and wellness businesses', 'Fitness', 'industry', '{"sections": ["access_control", "payment_security", "data_protection", "device_security"]}'::jsonb),
('Small Business Essentials', 'General security checklist for small businesses across all industries', 'General', 'general', '{"sections": ["access_control", "backup", "email_security", "device_security", "web_security", "data_handling", "incident_response"]}'::jsonb);

-- Default compliance check definitions (DPDP + IT Act)
INSERT INTO playbooks (title, category, summary, steps, effort, tools_required) VALUES
('Enable Multi-Factor Authentication', 'Access Control', 'Add MFA on all business email and admin accounts', '["Identify all admin accounts", "Enable MFA on email provider", "Enable MFA on cloud tools", "Document MFA setup for each system", "Train staff on MFA usage"]'::jsonb, '2-4 hours', ARRAY['Email provider admin', 'Cloud service admin']),
('Set Up Automated Backups', 'Recovery', 'Configure automated backups for critical business data', '["Identify critical data and systems", "Choose backup solution (cloud + local)", "Configure automated daily backups", "Test restore process", "Document backup procedures"]'::jsonb, '4-8 hours', ARRAY['Backup software', 'Cloud storage']),
('Create Incident Response Plan', 'Incident Response', 'Build a simple incident response plan for common scenarios', '["List likely incident scenarios", "Define response steps per scenario", "Assign team roles", "Create communication template", "Test plan with tabletop exercise"]'::jsonb, '3-6 hours', ARRAY['Document template']),
('Review User Access Rights', 'Access Control', 'Audit and clean up user accounts and permissions', '["List all user accounts", "Remove inactive accounts", "Review admin privileges", "Implement principle of least privilege", "Schedule quarterly access reviews"]'::jsonb, '2-3 hours', ARRAY['Admin access to each system']);
