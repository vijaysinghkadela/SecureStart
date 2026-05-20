"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import PostureBadge from "@/components/dashboard/posture-badge";
import SeverityPill from "@/components/findings/severity-pill";
import Link from "next/link";

interface ClientDetail {
  id: string;
  business_name: string;
  industry: string | null;
  website_url: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  location_city: string | null;
  location_state: string;
  notes: string | null;
  assessments: any[];
}

export default function ClientDetailPage() {
  const params = useParams();
  const [client, setClient] = useState<ClientDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/clients/${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setClient(data);
      }
      setLoading(false);
    }
    load();
  }, [params.id]);

  if (loading) return <div className="p-8 text-gray-500">Loading...</div>;
  if (!client) return <div className="p-8 text-red-500">Client not found</div>;

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{client.business_name}</h1>
          <p className="text-gray-600">{client.industry} &middot; {client.website_url || client.location_city || ""}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="p-4 bg-white rounded-lg border">
          <p className="text-gray-500">Contact</p>
          <p className="font-medium">{client.contact_email || "—"}</p>
          <p className="font-medium">{client.contact_phone || "—"}</p>
        </div>
        <div className="p-4 bg-white rounded-lg border">
          <p className="text-gray-500">Location</p>
          <p className="font-medium">{[client.location_city, client.location_state].filter(Boolean).join(", ") || "—"}</p>
        </div>
      </div>

      {client.notes && (
        <div className="bg-white p-4 rounded-lg border text-sm">
          <p className="text-gray-500 mb-1">Notes</p>
          <p className="text-gray-700">{client.notes}</p>
        </div>
      )}

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Assessments</h2>
          <Link href={`/assessments/new?client_id=${client.id}`}
                className="px-4 py-2 bg-mta-red text-white rounded-lg text-sm hover:bg-red-800">
            New Assessment
          </Link>
        </div>
        {(!client.assessments || client.assessments.length === 0) ? (
          <div className="text-center py-12 bg-white rounded-lg border text-gray-500">
            No assessments yet
          </div>
        ) : (
          <div className="space-y-3">
            {client.assessments.map((a: any) => (
              <Link key={a.id} href={`/assessments/${a.id}`}
                    className="block p-4 bg-white rounded-lg border hover:shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{a.title}</p>
                    <p className="text-sm text-gray-500">{a.assessment_type} &middot; {new Date(a.created_at).toLocaleDateString()}</p>
                  </div>
                  <SeverityPill severity={a.overall_posture} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
