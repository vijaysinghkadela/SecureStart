// ============================================================================
// SecureStart — Report Generator Engine (DOCX)
// Generates branded MTA cybersecurity reports using the docx library
// ============================================================================

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  WidthType,
  TableLayoutType,
  PageBreak,
  Header,
  Footer,
  ExternalHyperlink,
  type ITableBordersOptions,
} from "docx";
// Returns buffer for serverless-compatible DOCX output
import type {
  Assessment,
  ClientProfile,
  Finding,
  RemediationTask,
  ComplianceCheck,
  Asset,
} from "@/types/database";

const MTA_RED = "6B1A1A";
const MTA_GRAY = "4A4A4A";
const MTA_LIGHT_GRAY = "F5F5F5";

interface ReportData {
  assessment: Assessment;
  client: ClientProfile;
  findingSet: Finding[];
  remediationSet: RemediationTask[];
  complianceSet: ComplianceCheck[];
  assetSet: Asset[];
}

const noBorders: ITableBordersOptions = {
  top: { style: BorderStyle.NONE, size: 0 },
  bottom: { style: BorderStyle.NONE, size: 0 },
  left: { style: BorderStyle.NONE, size: 0 },
  right: { style: BorderStyle.NONE, size: 0 },
};

function buildCoverPage(data: ReportData): Paragraph[] {
  return [
    new Paragraph({ spacing: { before: 4000 } }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "SECURESTART",
          font: "Inter",
          size: 28,
          color: MTA_RED,
          bold: true,
        }),
      ],
    }),
    new Paragraph({ spacing: { before: 600 } }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "Cybersecurity Assessment Report",
          font: "Inter",
          size: 36,
          bold: true,
        }),
      ],
    }),
    new Paragraph({ spacing: { before: 200 } }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: data.client.business_name,
          font: "Inter",
          size: 28,
          color: MTA_GRAY,
        }),
      ],
    }),
    new Paragraph({ spacing: { before: 3000 } }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: `Assessment Date: ${data.assessment.assessment_date || "N/A"}`,
          font: "Inter",
          size: 20,
          color: MTA_GRAY,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: `Report Generated: ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`,
          font: "Inter",
          size: 20,
          color: MTA_GRAY,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "\nManglam Technical Agency",
          font: "Inter",
          size: 18,
          bold: true,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "UDYAM-RJ-15-0094091",
          font: "Inter",
          size: 16,
          color: MTA_GRAY,
        }),
      ],
    }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function buildExecutiveSummary(data: ReportData): Paragraph[] {
  const postureLabel =
    data.assessment.overall_posture === "red"
      ? "At Risk — Immediate Action Required"
      : data.assessment.overall_posture === "amber"
        ? "Moderate — Needs Attention"
        : "Good — Controls in Place";

  const criticalFindings = data.findingSet
    .filter((f) => f.severity === "critical")
    .slice(0, 3);

  return [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [
        new TextRun({ text: "Executive Summary", font: "Inter", bold: true, color: MTA_RED }),
      ],
    }),
    new Paragraph({ spacing: { before: 200 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: `This report summarises the cybersecurity assessment conducted for ${data.client.business_name}. The assessment identified areas of strength and opportunities for improvement in the business's security posture.`,
          font: "Inter",
          size: 20,
        }),
      ],
    }),
    new Paragraph({ spacing: { before: 200 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Overall Posture: `,
          font: "Inter",
          size: 22,
          bold: true,
        }),
        new TextRun({
          text: postureLabel,
          font: "Inter",
          size: 22,
          bold: true,
          color: data.assessment.overall_posture === "red"
            ? "DC2626"
            : data.assessment.overall_posture === "amber"
              ? "F59E0B"
              : "059669",
        }),
      ],
    }),
    new Paragraph({ spacing: { before: 200 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Risk Score: `,
          font: "Inter",
          size: 20,
          bold: true,
        }),
        new TextRun({
          text: `${Math.round(data.assessment.overall_score || 0)}/100`,
          font: "Inter",
          size: 20,
        }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Findings: ${data.assessment.critical_count} Critical, ${data.assessment.high_count} High, ${data.assessment.medium_count} Medium, ${data.assessment.low_count} Low`,
          font: "Inter",
          size: 20,
        }),
      ],
    }),
    new Paragraph({ spacing: { before: 300 } }),
    ...(criticalFindings.length > 0
      ? [
          new Paragraph({
            children: [
              new TextRun({
                text: "Top Priority Issues:",
                font: "Inter",
                size: 20,
                bold: true,
              }),
            ],
          }),
          ...criticalFindings.map(
            (f) =>
              new Paragraph({
                spacing: { before: 100 },
                children: [
                  new TextRun({
                    text: `\u2022 ${f.title}`,
                    font: "Inter",
                    size: 19,
                  }),
                ],
              })
          ),
        ]
      : []),
    new Paragraph({ spacing: { before: 200 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: "Recommended Next Steps:",
          font: "Inter",
          size: 20,
          bold: true,
        }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: "1. Address critical and high-severity findings immediately.",
          font: "Inter",
          size: 19,
        }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: "2. Implement the remediation roadmap in priority order.",
          font: "Inter",
          size: 19,
        }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: "3. Schedule a retest within 90 days to verify improvements.",
          font: "Inter",
          size: 19,
        }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: "4. Consider a monthly monitoring retainer for ongoing protection.",
          font: "Inter",
          size: 19,
        }),
      ],
    }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function buildScopeMethodology(data: ReportData): Paragraph[] {
  return [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [
        new TextRun({ text: "Scope and Methodology", font: "Inter", bold: true, color: MTA_RED }),
      ],
    }),
    new Paragraph({ spacing: { before: 200 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: "This assessment was conducted by Manglam Technical Agency (MTA) using the SecureStart methodology, a structured framework designed for small and medium businesses in India.",
          font: "Inter",
          size: 20,
        }),
      ],
    }),
    new Paragraph({ spacing: { before: 200 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: "The assessment evaluated the following areas:",
          font: "Inter",
          size: 20,
        }),
      ],
    }),
    ...(
      [
        "Access Control & Authentication",
        "Data Protection & Privacy",
        "Backup & Recovery Readiness",
        "Web & Email Security",
        "Device & Endpoint Security",
        "Incident Response Preparedness",
        "Compliance (DPDP Act 2023, IT Act 2000)",
      ] as const
    ).map(
      (area) =>
        new Paragraph({
          spacing: { before: 60 },
          children: [
            new TextRun({
              text: `\u2022 ${area}`,
              font: "Inter",
              size: 19,
            }),
          ],
        })
    ),
    new Paragraph({ spacing: { before: 200 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: "Risk Scoring: Each finding is scored on a 100-point scale using exposure, likelihood, business impact, control weakness, recovery readiness, and compliance relevance factors.",
          font: "Inter",
          size: 18,
          color: MTA_GRAY,
        }),
      ],
    }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function buildAssetOverview(data: ReportData): (Paragraph | Table)[] {
  const assetRows = data.assetSet.map(
    (a) =>
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: a.name, font: "Inter", size: 18 })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: a.asset_type, font: "Inter", size: 18 })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: a.status, font: "Inter", size: 18 })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: a.owner || "--", font: "Inter", size: 18 })] })] }),
        ],
      })
  );

  return [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [
        new TextRun({ text: "Asset Overview", font: "Inter", bold: true, color: MTA_RED }),
      ],
    }),
    new Paragraph({ spacing: { before: 200 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: `The assessment reviewed ${data.assetSet.length} digital assets across the business.`,
          font: "Inter",
          size: 20,
        }),
      ],
    }),
    new Paragraph({ spacing: { before: 200 } }),
    new Table({
      rows: [
        new TableRow({
          tableHeader: true,
          children: ["Name", "Type", "Status", "Owner"].map(
            (header) =>
              new TableCell({
                shading: { fill: MTA_RED },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: header,
                        font: "Inter",
                        size: 18,
                        bold: true,
                        color: "FFFFFF",
                      }),
                    ],
                  }),
                ],
              })
          ),
        }),
        ...assetRows,
      ],
    }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function buildFindingsTable(data: ReportData): (Paragraph | Table)[] {
  const headerRow = new TableRow({
    tableHeader: true,
    children: ["Severity", "Finding", "Category", "Score"].map(
      (header) =>
        new TableCell({
          shading: { fill: MTA_RED },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: header,
                  font: "Inter",
                  size: 18,
                  bold: true,
                  color: "FFFFFF",
                }),
              ],
            }),
          ],
        })
    ),
  });

  const sortedFindings = [...data.findingSet].sort(
    (a, b) => (b.score || 0) - (a.score || 0)
  );

  const findingRows = sortedFindings.map(
    (f) =>
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: f.severity.toUpperCase(),
                    font: "Inter",
                    size: 16,
                    bold: true,
                    color:
                      f.severity === "critical"
                        ? "DC2626"
                        : f.severity === "high"
                          ? "EA580C"
                          : "4B5563",
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: f.title, font: "Inter", size: 17 }),
                ],
              }),
            ],
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: f.category || "General",
                    font: "Inter",
                    size: 17,
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: `${Math.round(f.score || 0)}/100`,
                    font: "Inter",
                    size: 17,
                  }),
                ],
              }),
            ],
          }),
        ],
      })
  );

  return [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [
        new TextRun({ text: "Findings Summary", font: "Inter", bold: true, color: MTA_RED }),
      ],
    }),
    new Paragraph({ spacing: { before: 200 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: `${sortedFindings.length} findings identified. Sorted by severity and risk score.`,
          font: "Inter",
          size: 20,
        }),
      ],
    }),
    new Paragraph({ spacing: { before: 200 } }),
    new Table({
      rows: [headerRow, ...findingRows],
    }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function buildRemediationRoadmap(data: ReportData): (Paragraph | Table)[] {
  const priorityOrder: Record<string, number> = {
    immediate: 0,
    this_month: 1,
    this_quarter: 2,
    ongoing: 3,
  };

  const sortedTasks = [...data.remediationSet].sort(
    (a, b) => (priorityOrder[a.priority] ?? 99) - (priorityOrder[b.priority] ?? 99)
  );

  const taskRows = sortedTasks.map(
    (t) =>
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: t.priority.replace("_", " ").toUpperCase(),
                    font: "Inter",
                    size: 16,
                    bold: true,
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: t.title, font: "Inter", size: 17 })],
              }),
            ],
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: t.status.replace("_", " "),
                    font: "Inter",
                    size: 17,
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: t.due_date || "--",
                    font: "Inter",
                    size: 17,
                  }),
                ],
              }),
            ],
          }),
        ],
      })
  );

  return [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [
        new TextRun({ text: "Remediation Roadmap", font: "Inter", bold: true, color: MTA_RED }),
      ],
    }),
    new Paragraph({ spacing: { before: 200 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: "The following action plan prioritises fixes by urgency and business impact.",
          font: "Inter",
          size: 20,
        }),
      ],
    }),
    new Paragraph({ spacing: { before: 200 } }),
    new Table({
      rows: [
        new TableRow({
          tableHeader: true,
          children: ["Priority", "Task", "Status", "Due Date"].map(
            (header) =>
              new TableCell({
                shading: { fill: MTA_RED },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: header,
                        font: "Inter",
                        size: 18,
                        bold: true,
                        color: "FFFFFF",
                      }),
                    ],
                  }),
                ],
              })
          ),
        }),
        ...taskRows,
      ],
    }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function buildComplianceSection(data: ReportData): (Paragraph | Table)[] {
  const dpdpChecks = data.complianceSet.filter((c) => c.framework === "DPDP");
  const itChecks = data.complianceSet.filter((c) => c.framework === "IT_ACT");

  function makeCheckRows(checks: ComplianceCheck[]) {
    return checks.map(
      (c) =>
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph({ children: [new TextRun({ text: c.title, font: "Inter", size: 17 })] })],
            }),
            new TableCell({
              children: [new Paragraph({ children: [new TextRun({ text: c.status.replace("_", " "), font: "Inter", size: 17, bold: true })] })],
            }),
            new TableCell({
              children: [new Paragraph({ children: [new TextRun({ text: c.notes || "--", font: "Inter", size: 16 })] })],
            }),
          ],
        })
    );
  }

  return [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [
        new TextRun({ text: "Compliance Mapping", font: "Inter", bold: true, color: MTA_RED }),
      ],
    }),
    new Paragraph({ spacing: { before: 200 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: "The following sections map assessment findings to Indian privacy and security regulations.",
          font: "Inter",
          size: 20,
        }),
      ],
    }),
    new Paragraph({ spacing: { before: 200 } }),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      children: [
        new TextRun({ text: "DPDP Act 2023", font: "Inter", bold: true, color: MTA_RED }),
      ],
    }),
    new Paragraph({ spacing: { before: 100 } }),
    new Table({
      rows: [
        new TableRow({
          tableHeader: true,
          children: ["Check", "Status", "Notes"].map(
            (h) =>
              new TableCell({
                shading: { fill: MTA_RED },
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: h, font: "Inter", size: 18, bold: true, color: "FFFFFF" })],
                  }),
                ],
              })
          ),
        }),
        ...makeCheckRows(dpdpChecks),
      ],
    }),
    new Paragraph({ spacing: { before: 300 } }),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      children: [
        new TextRun({ text: "IT Act 2000", font: "Inter", bold: true, color: MTA_RED }),
      ],
    }),
    new Paragraph({ spacing: { before: 100 } }),
    new Table({
      rows: [
        new TableRow({
          tableHeader: true,
          children: ["Check", "Status", "Notes"].map(
            (h) =>
              new TableCell({
                shading: { fill: MTA_RED },
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: h, font: "Inter", size: 18, bold: true, color: "FFFFFF" })],
                  }),
                ],
              })
          ),
        }),
        ...makeCheckRows(itChecks),
      ],
    }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function buildRetestPlan(): Paragraph[] {
  return [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [
        new TextRun({ text: "Retest and Monitoring Plan", font: "Inter", bold: true, color: MTA_RED }),
      ],
    }),
    new Paragraph({ spacing: { before: 200 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: "Cybersecurity is not a one-time exercise. To maintain protection, MTA recommends:",
          font: "Inter",
          size: 20,
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 150 },
      children: [
        new TextRun({ text: "\u2022 Retest in 90 days to verify remediation", font: "Inter", size: 19 }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "\u2022 Monthly health check reports", font: "Inter", size: 19 }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "\u2022 Quarterly compliance reviews", font: "Inter", size: 19 }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "\u2022 Staff security awareness training annually", font: "Inter", size: 19 }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "\u2022 Ongoing monitoring retainer for continuous protection", font: "Inter", size: 19 }),
      ],
    }),
    new Paragraph({ spacing: { before: 300 } }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "For questions about this report, contact MTA:",
          font: "Inter",
          size: 18,
          color: MTA_GRAY,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "+91 8003903572 | manglamtechnicalagency@gmail.com",
          font: "Inter",
          size: 18,
          color: MTA_GRAY,
        }),
      ],
    }),
  ];
}

export async function generateReport(
  data: ReportData
): Promise<Buffer> {
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: "Inter", size: 20 },
          paragraph: { spacing: { after: 120 } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: "SECURESTART by MTA",
                    font: "Inter",
                    size: 14,
                    color: MTA_GRAY,
                    italics: true,
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: "Manglam Technical Agency | UDYAM-RJ-15-0094091 | Confidential",
                    font: "Inter",
                    size: 14,
                    color: MTA_GRAY,
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          ...buildCoverPage(data),
          ...buildExecutiveSummary(data),
          ...buildScopeMethodology(data),
          ...buildAssetOverview(data),
          ...buildFindingsTable(data),
          ...buildRemediationRoadmap(data),
          ...buildComplianceSection(data),
          ...buildRetestPlan(),
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
}
