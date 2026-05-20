"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import SeverityPill from "@/components/findings/severity-pill";

export default function FindingDetailPage() {
  const params = useParams();
  const [finding, setFinding] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/findings/${params.id}`);
      if (res.ok) setFinding(await res.json());
      setLoading(false);
    }
    load();
  }, [params.id]);

  if (loading) return <div className="p-8 text-gray-500">Loading...</div>;
  if (!finding) return <div className="p-8 text-red-500">Finding not found</div>;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{finding.title}</h1>
          <p className="text-gray-600">{finding.category} &middot; {finding.subcategory}</p>
        </div>
        <SeverityPill severity={finding.severity} />
      </div>

      <div className="bg-white p-6 rounded-lg border space-y-4">
        <section>
          <h2 className="font-semibold mb-1">Description</h2>
          <p className="text-gray-700">{finding.description}</p>
        </section>
        {finding.remediation_guidance && (
          <section>
            <h2 className="font-semibold mb-1">Remediation</h2>
            <p className="text-gray-700">{finding.remediation_guidance}</p>
          </section>
        )}
        {finding.business_impact && (
          <section>
            <h2 className="font-semibold mb-1">Business Impact</h2>
            <p className="text-gray-700">{finding.business_impact}</p>
          </section>
        )}
      </div>

      <div className="bg-white p-6 rounded-lg border">
        <h2 className="font-semibold mb-3">Evidence Items</h2>
        {(!finding.evidence_items || finding.evidence_items.length === 0) ? (
          <p className="text-gray-500 text-sm">No evidence uploaded yet</p>
        ) : (
          <div className="space-y-2">
            {finding.evidence_items.map((e: any) => (
              <div key={e.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <p className="text-sm font-medium">{e.type}</p>
                  <p className="text-xs text-gray-500">{e.description}</p>
                </div>
                {e.file_url && (
                  <a href={e.file_url} target="_blank" rel="noopener noreferrer"
                     className="text-xs text-blue-600 hover:underline">View File</a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {finding.assets && (
        <div className="bg-white p-6 rounded-lg border">
          <h2 className="font-semibold mb-1">Affected Asset</h2>
          <p className="font-medium">{finding.assets.name}</p>
          <p className="text-sm text-gray-500">{finding.assets.asset_type} &middot; {finding.assets.value}</p>
        </div>
      )}
    </div>
  );
}
