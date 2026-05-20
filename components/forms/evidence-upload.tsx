"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";

interface EvidenceUploadProps {
  findingId: string;
  organizationId: string;
  onUploaded?: () => void;
}

export function EvidenceUpload({ findingId, organizationId, onUploaded }: EvidenceUploadProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [description, setDescription] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fileRef.current?.files?.[0]) return;
    setUploading(true);

    const file = fileRef.current.files[0];
    const formData = new FormData();
    formData.append("file", file);

    const uploadRes = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    if (!uploadRes.ok) { setUploading(false); return; }
    const { url } = await uploadRes.json();

    await fetch("/api/evidence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        finding_id: findingId,
        organization_id: organizationId,
        type: file.type.startsWith("image/") ? "screenshot" : "document",
        description,
        file_url: url,
      }),
    });

    setUploading(false);
    setDescription("");
    if (fileRef.current) fileRef.current.value = "";
    onUploaded?.();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 p-4 bg-gray-50 rounded-lg">
      <input ref={fileRef} type="file" className="text-sm" required />
      <input className="w-full border rounded-lg p-2 text-sm" placeholder="Description..."
             value={description} onChange={e => setDescription(e.target.value)} />
      <Button type="submit" disabled={uploading} size="sm">
        {uploading ? "Uploading..." : "Upload Evidence"}
      </Button>
    </form>
  );
}
