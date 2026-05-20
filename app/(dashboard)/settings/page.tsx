"use client";

import Header from "@/components/layout/header";

export default function SettingsPage() {
  return (
    <div>
      <Header title="Settings" description="Platform configuration" />

      <div className="p-6 space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Organization</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Display Name</label>
              <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" defaultValue="Manglam Technical Agency" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Udyam Number</label>
              <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" defaultValue="UDYAM-RJ-15-0094091" readOnly />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Branding</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Primary Color</label>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded border" style={{ backgroundColor: "#6B1A1A" }} />
                <span className="text-sm text-gray-600">#6B1A1A</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Brand Name</label>
              <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" defaultValue="SecureStart by MTA" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Demo Mode</h2>
          <p className="text-sm text-gray-500 mb-3">Sample data is loaded. This can be toggled in production.</p>
          <span className="inline-block bg-emerald-100 text-emerald-800 px-3 py-1 rounded-lg text-xs font-medium">
            Active
          </span>
        </div>
      </div>
    </div>
  );
}
