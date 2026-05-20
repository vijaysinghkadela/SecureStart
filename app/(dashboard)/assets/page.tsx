"use client";

import Header from "@/components/layout/header";

const demoAssets = [
  { id: "1", name: "CarePlus Website", type: "website", value: "https://careplusclinic.com", exposure: "public", status: "active" },
  { id: "2", name: "CarePlus Email Domain", type: "email_domain", value: "careplusclinic.com", exposure: "public", status: "active" },
  { id: "3", name: "Practo Practice Management", type: "cloud_service", value: "practo.com/clinic", exposure: "authenticated", status: "active" },
  { id: "4", name: "Gmail Admin Account", type: "admin_account", value: "admin@careplusclinic.com", exposure: "authenticated", status: "active" },
  { id: "5", name: "Patient Data Backup", type: "backup", value: "NAS at clinic", exposure: "internal", status: "active" },
  { id: "6", name: "Reception Desktop", type: "device", value: "PC-001", exposure: "internal", status: "active" },
];

export default function AssetsPage() {
  return (
    <div>
      <Header title="Assets" description="Digital asset inventory" />

      <div className="p-6">
        <div className="flex justify-end mb-4">
          <button className="bg-mta-red text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-mta-red-dark transition-colors">
            + Add Asset
          </button>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {["Name", "Type", "Value", "Exposure", "Status"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-medium text-gray-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {demoAssets.map((a) => (
                <tr key={a.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{a.name}</td>
                  <td className="px-4 py-3 text-gray-600">{a.type.replace("_", " ")}</td>
                  <td className="px-4 py-3 text-gray-600 font-mono text-xs">{a.value}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                      a.exposure === "public" ? "bg-red-50 text-red-700" :
                      a.exposure === "authenticated" ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-blue-700"
                    }`}>
                      {a.exposure}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-xs font-medium">{a.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
