"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AssetFormProps {
  organizationId: string;
  assessmentId?: string;
  onCreated?: () => void;
}

export function AssetForm({ organizationId, assessmentId, onCreated }: AssetFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "", asset_type: "domain", value: "", owner: "", notes: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch("/api/assets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, organization_id: organizationId, assessment_id: assessmentId || null }),
    });
    if (res.ok) {
      setForm({ name: "", asset_type: "domain", value: "", owner: "", notes: "" });
      onCreated?.();
    }
    setSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 p-4 bg-gray-50 rounded-lg">
      <Input id="asset_name" label="Asset Name" value={form.name}
             onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
      <div>
        <label className="block text-sm font-medium mb-1">Type</label>
        <select className="w-full border rounded-lg p-2 text-sm" value={form.asset_type}
                onChange={e => setForm(f => ({ ...f, asset_type: e.target.value }))}>
          <option value="domain">Domain</option>
          <option value="server">Server</option>
          <option value="application">Application</option>
          <option value="database">Database</option>
          <option value="endpoint">Endpoint</option>
          <option value="network">Network Device</option>
          <option value="cloud">Cloud Service</option>
          <option value="other">Other</option>
        </select>
      </div>
      <Input id="asset_value" label="Value/URL" value={form.value}
             onChange={e => setForm(f => ({ ...f, value: e.target.value }))} />
      <Input id="asset_owner" label="Owner" value={form.owner}
             onChange={e => setForm(f => ({ ...f, owner: e.target.value }))} />
      <Input id="asset_notes" label="Notes" value={form.notes}
             onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
      <Button type="submit" disabled={submitting} size="sm">
        {submitting ? "Adding..." : "Add Asset"}
      </Button>
    </form>
  );
}
