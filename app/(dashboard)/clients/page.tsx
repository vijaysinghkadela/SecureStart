"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/layout/header";
import SeverityPill from "@/components/findings/severity-pill";

export default function ClientsPage() {
  const router = useRouter();
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/clients")
      .then(r => r.json())
      .then(data => { setClients(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <Header title="Clients" description="Manage your client portfolio" />

      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <input type="text" placeholder="Search clients..."
                 className="px-3 py-2 border border-gray-300 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-mta-red/20 focus:border-mta-red" />
          <button onClick={() => router.push("/clients/new")}
                  className="bg-mta-red text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-800 transition-colors">
            + New Client
          </button>
        </div>

        {loading ? <div className="text-center py-12 text-gray-500">Loading...</div> : (
          <div className="overflow-x-auto bg-white rounded-xl border border-gray-200">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {["Business Name", "Industry", "Contact", "Status", "Posture"].map(h => (
                    <th key={h} className="text-left px-4 py-3 font-medium text-gray-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {clients.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-12 text-gray-500">No clients yet</td></tr>
                )}
                {clients.map((c: any) => (
                  <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                      onClick={() => router.push(`/clients/${c.id}`)}>
                    <td className="px-4 py-3 font-medium text-gray-900">{c.business_name}</td>
                    <td className="px-4 py-3 text-gray-600">{c.industry}</td>
                    <td className="px-4 py-3 text-gray-600">{c.contact_email}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">--</td>
                    <td className="px-4 py-3">--</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
