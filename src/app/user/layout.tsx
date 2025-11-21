"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Video, User } from "lucide-react";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const menu = [
    { name: "Dashboard", icon: Home, href: "/user/dashboard" },
    { name: "Videos", icon: Video, href: "/user/videos" },
    { name: "Profile", icon: User, href: "/user/profile" },
  ];

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      {/* SIDEBAR */}
      <aside className="w-64 bg-gray-900 border-r border-gray-700 fixed h-full p-6">
        <h1 className="text-2xl font-bold mb-8 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
          🎓 User Panel
        </h1>

        <nav className="flex flex-col gap-3">
          {menu.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl transition font-medium
                  ${
                    active
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-800/40"
                      : "text-gray-300 hover:bg-gray-800 hover:text-white"
                  }
                `}
              >
                <Icon size={20} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="ml-64 flex-1 p-6">{children}</main>
    </div>
  );
}
