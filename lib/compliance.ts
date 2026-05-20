// ============================================================================
// SecureStart — Compliance Mapping Engine
// Maps findings to DPDP Act 2023 and IT Act 2000 requirements
// ============================================================================

export interface ComplianceRequirement {
  framework: string;
  checkId: string;
  title: string;
  description: string;
  category: string;
}

export interface ComplianceMapping {
  requirement: ComplianceRequirement;
  matchedCategories: string[];
  status: "compliant" | "partial" | "non_compliant" | "not_assessed";
}

const DPDP_CHECKS: ComplianceRequirement[] = [
  {
    framework: "DPDP",
    checkId: "DPDP-01",
    title: "Personal Data Inventory",
    description: "Does the business know what personal data it collects, stores, and processes?",
    category: "data_governance",
  },
  {
    framework: "DPDP",
    checkId: "DPDP-02",
    title: "Consent Mechanism",
    description: "Is consent obtained from data principals before collecting personal data?",
    category: "data_governance",
  },
  {
    framework: "DPDP",
    checkId: "DPDP-03",
    title: "Data Retention Policy",
    description: "Is there a defined retention schedule and deletion process?",
    category: "data_governance",
  },
  {
    framework: "DPDP",
    checkId: "DPDP-04",
    title: "Access Control for Personal Data",
    description: "Are access controls in place for systems handling personal data?",
    category: "access_control",
  },
  {
    framework: "DPDP",
    checkId: "DPDP-05",
    title: "Breach Notification Readiness",
    description: "Is there a process to notify authorities and affected individuals in case of breach?",
    category: "incident_response",
  },
  {
    framework: "DPDP",
    checkId: "DPDP-06",
    title: "Data Principal Rights",
    description: "Can data principals request access, correction, or deletion of their data?",
    category: "data_governance",
  },
];

const IT_ACT_CHECKS: ComplianceRequirement[] = [
  {
    framework: "IT_ACT",
    checkId: "IT-01",
    title: "Reasonable Security Practices",
    description: "Are reasonable security practices implemented as per IT Act 2000 Section 43A?",
    category: "access_control",
  },
  {
    framework: "IT_ACT",
    checkId: "IT-02",
    title: "Data Protection Measures",
    description: "Is data protected at rest and in transit?",
    category: "data_protection",
  },
  {
    framework: "IT_ACT",
    checkId: "IT-03",
    title: "Incident Response Capability",
    description: "Is there an incident handling process as per IT Act guidelines?",
    category: "incident_response",
  },
];

export function getAllRequirements(): ComplianceRequirement[] {
  return [...DPDP_CHECKS, ...IT_ACT_CHECKS];
}

export function mapFindingCategoryToCompliance(
  findingCategories: string[]
): ComplianceMapping[] {
  const findingsSet = new Set(
    findingCategories.map((c) => c.toLowerCase().replace(/\s+/g, "_"))
  );

  return getAllRequirements().map((req) => {
    const matched = findingsSet.has(req.category);
    return {
      requirement: req,
      matchedCategories: matched ? [req.category] : [],
      status: "not_assessed",
    };
  });
}

export function getFrameworkSummary(framework: string): {
  label: string;
  description: string;
  color: string;
} {
  if (framework === "DPDP") {
    return {
      label: "DPDP Act 2023",
      description: "Digital Personal Data Protection Act",
      color: "#6B1A1A",
    };
  }
  return {
    label: "IT Act 2000",
    description: "Information Technology Act, 2000",
    color: "#1A365D",
  };
}
