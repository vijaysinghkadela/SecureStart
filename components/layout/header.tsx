"use client";

import { Bell, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface HeaderProps {
  title: string;
  description?: string;
}

export default function Header({ title, description }: HeaderProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
      <div>
        <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
        {description && (
          <p className="text-xs text-gray-500">{description}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500" aria-label="Notifications">
          <Bell size={18} />
        </button>
        <button onClick={handleLogout} disabled={loggingOut}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500" aria-label="Sign out">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
