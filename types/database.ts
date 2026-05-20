// ============================================================================
// SecureStart — Database TypeScript Types
// Auto-generated from Supabase schema. Manual additions for enums.
// ============================================================================

export type UserRole = 'super_admin' | 'analyst' | 'reviewer' | 'client_viewer';
export type AssessmentStatus = 'draft' | 'in_progress' | 'under_review' | 'completed' | 'archived';
export type AssetType = 'website' | 'subdomain' | 'email_domain' | 'cloud_service' | 'admin_account' | 'device' | 'endpoint' | 'backup' | 'application' | 'network_device' | 'database' | 'api_endpoint';
export type AssetStatus = 'active' | 'inactive' | 'deprecated' | 'unknown';
export type FindingStatus = 'open' | 'in_progress' | 'mitigated' | 'accepted_risk' | 'closed' | 'false_positive';
export type RiskSeverity = 'critical' | 'high' | 'medium' | 'low' | 'informational';
export type RiskPosture = 'red' | 'amber' | 'green';
export type EvidenceType = 'screenshot' | 'document' | 'scan_output' | 'note' | 'policy_file' | 'mfa_proof' | 'backup_proof' | 'access_review' | 'communication';
export type RemediationPriority = 'immediate' | 'this_month' | 'this_quarter' | 'ongoing';
export type ComplianceState = 'compliant' | 'partial' | 'non_compliant' | 'not_assessed';
export type ScanStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  is_demo: boolean;
  subscription_tier: string;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  default_role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Membership {
  id: string;
  organization_id: string;
  profile_id: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface ClientProfile {
  id: string;
  organization_id: string;
  business_name: string;
  contact_person: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  industry: string | null;
  business_size: string | null;
  location_city: string | null;
  location_state: string;
  website_url: string | null;
  handles_personal_data: boolean;
  uses_cloud_tools: boolean;
  has_website: boolean;
  uses_email_hosting: boolean;
  processes_payments: boolean;
  stores_sensitive_data: boolean;
  notes: string | null;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Assessment {
  id: string;
  organization_id: string;
  client_profile_id: string;
  template_id: string | null;
  title: string;
  description: string | null;
  status: AssessmentStatus;
  scope_notes: string | null;
  assessment_date: string | null;
  review_date: string | null;
  next_review_date: string | null;
  overall_score: number | null;
  overall_posture: RiskPosture | null;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
  evidence_count: number;
  task_count: number;
  completed_task_count: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Asset {
  id: string;
  organization_id: string;
  assessment_id: string | null;
  asset_type: AssetType;
  name: string;
  value: string | null;
  owner: string | null;
  status: AssetStatus;
  exposure: string | null;
  confidence: string | null;
  source: string | null;
  notes: string | null;
  tags: string[] | null;
  metadata: Record<string, unknown>;
  last_seen_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Finding {
  id: string;
  organization_id: string;
  assessment_id: string;
  asset_id: string | null;
  scan_result_id: string | null;
  title: string;
  category: string | null;
  description: string;
  severity: RiskSeverity;
  status: FindingStatus;
  score: number | null;
  exposure_score: number | null;
  impact_score: number | null;
  likelihood_score: number | null;
  control_score: number | null;
  recovery_score: number | null;
  compliance_score: number | null;
  business_impact: string | null;
  remediation_guidance: string | null;
  references: string[] | null;
  created_by: string | null;
  assigned_to: string | null;
  due_date: string | null;
  mitigated_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface EvidenceItem {
  id: string;
  organization_id: string;
  finding_id: string;
  evidence_type: EvidenceType;
  title: string;
  description: string | null;
  file_path: string | null;
  file_type: string | null;
  file_size: number | null;
  notes: string | null;
  captured_by: string | null;
  captured_at: string;
  created_at: string;
}

export interface RemediationTask {
  id: string;
  organization_id: string;
  assessment_id: string;
  finding_id: string | null;
  title: string;
  description: string | null;
  priority: RemediationPriority;
  status: FindingStatus;
  effort: string | null;
  assigned_to: string | null;
  due_date: string | null;
  completed_at: string | null;
  notes: string | null;
  retest_required: boolean;
  retest_passed: boolean | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface ComplianceCheck {
  id: string;
  organization_id: string;
  assessment_id: string;
  framework: string;
  check_id: string;
  title: string;
  description: string | null;
  status: ComplianceState;
  notes: string | null;
  evidence_refs: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface ReportExport {
  id: string;
  organization_id: string;
  assessment_id: string;
  report_type: string;
  format: string;
  file_path: string | null;
  file_size: number | null;
  status: string;
  config: Record<string, unknown>;
  generated_by: string | null;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  organization_id: string;
  profile_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  details: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  organization_id: string;
  profile_id: string | null;
  title: string;
  body: string | null;
  type: string;
  is_read: boolean;
  link: string | null;
  created_at: string;
}

export interface Template {
  id: string;
  organization_id: string | null;
  name: string;
  description: string | null;
  industry_focus: string | null;
  category: string | null;
  config: Record<string, unknown>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Playbook {
  id: string;
  organization_id: string | null;
  title: string;
  category: string | null;
  summary: string | null;
  steps: string[];
  effort: string | null;
  tools_required: string[] | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}
