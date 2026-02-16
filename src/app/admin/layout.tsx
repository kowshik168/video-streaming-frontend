"use client";

import { ReactNode } from "react";
import AdminGuard from "@/components/AdminGuard";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FolderOpen, Film, Upload, LogOut } from "lucide-react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Topics", href: "/admin/videos", icon: FolderOpen },
    { name: "Upload", href: "/admin/upload", icon: Upload },
  ];

  return (
    <AdminGuard>
      <div className="flex min-h-screen bg-[#0a0a0f] text-white font-[var(--font-geist-sans)]">
        {/* Sidebar */}
        <aside className="w-64 flex-shrink-0 border-r border-white/10 bg-black/20 flex flex-col">
          <Link
            href="/"
            className="flex items-center gap-2 p-5 border-b border-white/10 hover:bg-white/5 transition-colors"
          >
            <div className="p-1.5 rounded-lg bg-violet-600/20 border border-violet-500/30">
              <Film className="w-5 h-5 text-violet-400" />
            </div>
            <span className="font-semibold tracking-tight">Video Stream</span>
          </Link>
          <span className="px-5 py-2 text-xs font-medium text-amber-400/80 uppercase tracking-wider">
            Admin
          </span>
          <nav className="flex flex-col gap-1 p-3">
            {navItems.map(({ name, href, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? "bg-violet-600/20 text-violet-300 border border-violet-500/30"
                      : "text-white/70 hover:bg-white/5 hover:text-white border border-transparent"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {name}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto p-3 border-t border-white/10">
            <Link
              href="/login"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/60 hover:bg-white/5 hover:text-white transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Sign out
            </Link>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0 overflow-auto">
          <div
            className="min-h-full opacity-[0.02] pointer-events-none fixed inset-0 left-64"
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)`,
              backgroundSize: "64px 64px",
            }}
          />
          <div className="relative z-10 p-6">{children}</div>
        </main>
      </div>
    </AdminGuard>
  );
}
