"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, FolderOpen, User, Film, LogOut } from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const menu = [
    { name: "Dashboard", icon: Home, href: "/user/dashboard" },
    { name: "Topics", icon: FolderOpen, href: "/user/videos" },
    { name: "Profile", icon: User, href: "/user/profile" },
  ];

  return (
    <ProtectedRoute>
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
          <span className="px-5 py-2 text-xs font-medium text-white/40 uppercase tracking-wider">
            User
          </span>
          <nav className="flex flex-col gap-1 p-3">
            {menu.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? "bg-violet-600/20 text-violet-300 border border-violet-500/30"
                      : "text-white/70 hover:bg-white/5 hover:text-white border border-transparent"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.name}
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
    </ProtectedRoute>
  );
}
