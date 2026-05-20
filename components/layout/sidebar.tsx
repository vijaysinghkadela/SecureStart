"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  FolderKanban,
  BugPlay,
  ClipboardList,
  FileBarChart,
  CheckSquare,
  FileText,
  Settings,
  LogOut,
  Bell,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Clients", href: "/clients", icon: Users },
  { label: "Assessments", href: "/assessments", icon: ShieldCheck },
  { label: "Assets", href: "/assets", icon: FolderKanban },
  { label: "Findings", href: "/findings", icon: BugPlay },
  { label: "Remediation", href: "/remediation", icon: ClipboardList },
  { label: "Reports", href: "/reports", icon: FileBarChart },
  { label: "Compliance", href: "/compliance", icon: CheckSquare },
  { label: "Templates", href: "/templates", icon: FileText },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="w-60 bg-white border-r border-gray-200 flex flex-col h-screen shrink-0">
      <div className="h-14 flex items-center px-4 border-b border-gray-200">
        <Link href="/dashboard" className="text-lg font-bold text-mta-red tracking-tight">
          SECURESTART
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-mta-red text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-gray-200 space-y-2">
        <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 w-full transition-colors">
          <Bell size={18} />
          Notifications
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 w-full transition-colors"
        >
          <LogOut size={18} />
          Sign Out
        </button>
        <div className="px-3 pt-2 text-xs text-gray-500">
          UDYAM-RJ-15-0094091
        </div>
      </div>
    </aside>
  );
}
