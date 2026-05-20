"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ClientForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    business_name: "",
    industry: "",
    website_url: "",
    contact_email: "",
    contact_phone: "",
    notes: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const res = await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const data = await res.json();
      router.push(`/clients/${data.id}`);
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Failed to create client");
    }
    setSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-lg border">
      {error && (
        <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg border border-red-200">{error}</div>
      )}
      <Input id="company_name" label="Company Name" value={form.business_name}
             onChange={e => setForm(f => ({ ...f, business_name: e.target.value }))} required />
      <Input id="industry" label="Industry" value={form.industry}
             onChange={e => setForm(f => ({ ...f, industry: e.target.value }))} />
      <Input id="website" label="Website" type="url" value={form.website_url}
             onChange={e => setForm(f => ({ ...f, website_url: e.target.value }))} />
      <Input id="contact_email" label="Contact Email" type="email" value={form.contact_email}
             onChange={e => setForm(f => ({ ...f, contact_email: e.target.value }))} required />
      <Input id="contact_phone" label="Contact Phone" value={form.contact_phone}
             onChange={e => setForm(f => ({ ...f, contact_phone: e.target.value }))} />
      <Input id="notes" label="Notes" value={form.notes}
             onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
      <Button type="submit" disabled={submitting}>
        {submitting ? "Saving..." : "Create Client"}
      </Button>
    </form>
  );
}
