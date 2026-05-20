"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function NewAssessmentForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const clientId = searchParams.get("client_id");
  const [clients, setClients] = useState<any[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    client_profile_id: clientId || "",
    title: "",
    assessment_type: "full",
    scope: "",
  });

  useEffect(() => {
    fetch("/api/clients")
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => { setClients(data); setLoadingClients(false); })
      .catch(() => setLoadingClients(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const res = await fetch("/api/assessments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        description: form.scope,
        assessment_date: new Date().toISOString(),
      }),
    });
    if (res.ok) {
      const data = await res.json();
      router.push(`/assessments/${data.id}`);
    } else {
      const err = await res.json().catch(() => ({ error: "Failed to create assessment" }));
      setError(err.error || "Failed to create assessment");
    }
    setSubmitting(false);
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold mb-6">New Assessment</h1>
      <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-lg border">
        {error && (
          <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg border border-red-200">{error}</div>
        )}
        <div>
          <label htmlFor="client" className="block text-sm font-medium mb-1">Client</label>
          {loadingClients ? (
            <select id="client" className="w-full border rounded-lg p-2 text-sm text-gray-400" disabled>
              <option>Loading clients...</option>
            </select>
          ) : (
            <select id="client" className="w-full border rounded-lg p-2 text-sm" value={form.client_profile_id}
                    onChange={e => setForm(f => ({ ...f, client_profile_id: e.target.value }))} required>
              <option value="">Select client...</option>
              {clients.map((c: any) => (
                <option key={c.id} value={c.id}>{c.business_name || c.company_name}</option>
              ))}
            </select>
          )}
        </div>
        <div>
          <label htmlFor="title" className="block text-sm font-medium mb-1">Title</label>
          <input id="title" className="w-full border rounded-lg p-2 text-sm" value={form.title}
                 onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
        </div>
        <div>
          <label htmlFor="type" className="block text-sm font-medium mb-1">Type</label>
          <select id="type" className="w-full border rounded-lg p-2 text-sm" value={form.assessment_type}
                  onChange={e => setForm(f => ({ ...f, assessment_type: e.target.value }))}>
            <option value="full">Full Assessment</option>
            <option value="quick">Quick Scan</option>
            <option value="compliance">Compliance Check</option>
            <option value="vulnerability">Vulnerability Assessment</option>
            <option value="gap">Gap Analysis</option>
          </select>
        </div>
        <div>
          <label htmlFor="scope" className="block text-sm font-medium mb-1">Scope</label>
          <textarea id="scope" className="w-full border rounded-lg p-2 text-sm" rows={4} value={form.scope}
                    onChange={e => setForm(f => ({ ...f, scope: e.target.value }))}
                    placeholder="Describe assessment scope..." />
        </div>
        <button type="submit" disabled={submitting}
                className="px-6 py-2 bg-mta-red text-white rounded-lg text-sm hover:bg-red-800 disabled:opacity-50">
          {submitting ? "Creating..." : "Create Assessment"}
        </button>
      </form>
    </div>
  );
}

export default function NewAssessmentPage() {
  return (
    <Suspense fallback={<div className="max-w-3xl mx-auto py-8 px-4"><div className="text-gray-500">Loading...</div></div>}>
      <NewAssessmentForm />
    </Suspense>
  );
}
