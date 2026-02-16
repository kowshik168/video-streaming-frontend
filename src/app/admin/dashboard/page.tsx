"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { fetchAdminDashboardStats, type AdminDashboardStats } from "@/lib/api";
import {
  Users,
  Video,
  Tag,
  UserPlus,
  Eye,
  HardDrive,
  Upload,
  Activity,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const CHART_COLORS = [
  "#a78bfa", // violet
  "#34d399", // emerald
  "#fbbf24", // amber
  "#f472b6", // pink
  "#60a5fa", // blue
  "#a3e635", // lime
];

const KPI_CONFIG = [
  { id: 1, title: "Total Users", key: "totalUsers" as const, icon: Users, color: "text-violet-400", bg: "bg-violet-500/10 border-violet-500/20" },
  { id: 2, title: "New Users (7 Days)", key: "newUsers7d" as const, icon: UserPlus, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
  { id: 3, title: "Total Videos", key: "totalVideos" as const, icon: Video, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  { id: 4, title: "Total Topics", key: "totalTopics" as const, icon: Tag, color: "text-pink-400", bg: "bg-pink-500/10 border-pink-500/20" },
  { id: 5, title: "Total Views", key: "totalViews" as const, icon: Eye, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  { id: 6, title: "Storage Used", key: "storageUsed" as const, icon: HardDrive, color: "text-cyan-400", bg: "bg-cyan-500/10 border-cyan-500/20" },
];

const QUICK_ACTIONS = [
  { label: "Upload Video", href: "/admin/upload", icon: Upload },
  { label: "Manage Videos", href: "/admin/videos", icon: Video },
];

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

const chartTooltipStyle = {
  backgroundColor: "rgba(10,10,15,0.95)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "12px",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminDashboardStats()
      .then((data: AdminDashboardStats) => {
        if (!cancelled) {
          setStats(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load stats");
          setStats(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const s = stats ?? {};
  const userGrowth = s.userGrowth ?? [];
  const uploadsData = s.uploads ?? [];
  const topicVideoData = s.topicVideos ?? [];
  const viewsData = s.viewsByDay ?? [];
  const roleDistribution = (s.roleDistribution ?? []).map((r: { name: string; value: number }, i: number) => ({ ...r, color: CHART_COLORS[i % CHART_COLORS.length] }));
  const storageBreakdown = (s.storageBreakdown ?? []).map((r: { name: string; value: number }, i: number) => ({ ...r, color: CHART_COLORS[i % CHART_COLORS.length] }));
  const activities = s.recentActivity ?? s.recentActivities ?? [];
  const topVideos = s.topVideos ?? [];

  const getKpiValue = (key: keyof AdminDashboardStats): string => {
    const v = s[key];
    if (typeof v === "number") {
      if (key === "storageUsed") return `${v} GB`;
      if (key === "totalViews" && v >= 1000) return formatNumber(v);
      return v.toLocaleString();
    }
    return "—";
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-8 pb-8">
        <div className="animate-pulse space-y-6">
          <div className="h-10 w-64 rounded-lg bg-white/10" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-28 rounded-2xl bg-white/10" />
            ))}
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="h-80 rounded-2xl bg-white/10" />
            <div className="h-80 rounded-2xl bg-white/10" />
          </div>
          <div className="h-96 rounded-2xl bg-white/10" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-8 pb-8">
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6">
          <p className="text-red-400 font-medium">Failed to load dashboard stats</p>
          <p className="text-white/60 text-sm mt-1">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-white/50 text-sm mt-1">
            Welcome back. Here&apos;s what&apos;s happening with your platform.
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex items-center gap-3"
        >
          <span className="text-white/40 text-sm">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" /> System operational
          </span>
        </motion.div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {KPI_CONFIG.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.03 }}
            className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-5 hover:bg-white/[0.06] transition-colors"
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2.5 rounded-xl border ${item.bg}`}>
                <item.icon className={`w-5 h-5 ${item.color}`} />
              </div>
              {item.key === "storageUsed" && s.storageUsedPercent != null && (
                <span className="flex items-center gap-0.5 text-xs font-medium text-white/50">
                  {s.storageUsedPercent}%
                </span>
              )}
            </div>
            <p className="text-2xl xl:text-3xl font-bold text-white">{getKpiValue(item.key)}</p>
            <p className="text-white/50 text-sm mt-1">{item.title}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row 1: User Growth + Uploads */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-6"
        >
          <h3 className="text-white font-semibold mb-1">User growth</h3>
          <p className="text-white/50 text-sm mb-4">Monthly registered users</p>
          <div className="h-72 w-full">
            {userGrowth.length === 0 ? (
              <div className="h-full flex items-center justify-center text-white/40 text-sm">No data</div>
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <Tooltip contentStyle={chartTooltipStyle} labelStyle={{ color: "rgba(255,255,255,0.8)" }} />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="#a78bfa"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#a78bfa" }}
                  name="Users"
                />
              </LineChart>
            </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-6"
        >
          <h3 className="text-white font-semibold mb-1">Video uploads</h3>
          <p className="text-white/50 text-sm mb-4">Weekly upload trend</p>
          <div className="h-72 w-full">
            {uploadsData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-white/40 text-sm">No data</div>
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={uploadsData}>
                <defs>
                  <linearGradient id="uploadGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="week" stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="uploads"
                  stroke="#34d399"
                  strokeWidth={2}
                  fill="url(#uploadGradient)"
                  name="Uploads"
                />
              </AreaChart>
            </ResponsiveContainer>
            )}
          </div>
        </motion.div>
      </div>

      {/* Charts Row 2: Topics Bar + Views + Pies */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="lg:col-span-2 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-6"
        >
          <h3 className="text-white font-semibold mb-1">Videos per topic</h3>
          <p className="text-white/50 text-sm mb-4">Content distribution by category</p>
          <div className="h-64 w-full">
            {topicVideoData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-white/40 text-sm">No data</div>
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topicVideoData} layout="vertical" margin={{ left: 0, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
                <XAxis type="number" stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <YAxis dataKey="topic" type="category" stroke="rgba(255,255,255,0.4)" fontSize={12} width={70} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Bar dataKey="videos" fill="#a78bfa" radius={[0, 8, 8, 0]} name="Videos" />
              </BarChart>
            </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-6"
        >
          <h3 className="text-white font-semibold mb-1">User roles</h3>
          <p className="text-white/50 text-sm mb-4">Platform user distribution</p>
          <div className="h-64 w-full">
            {roleDistribution.length === 0 ? (
              <div className="h-full flex items-center justify-center text-white/40 text-sm">No data</div>
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="name"
                >
                  {roleDistribution.map((entry: { name: string; value: number; color: string }) => (
                    <Cell key={entry.name} fill={entry.color} stroke="rgba(10,10,15,0.8)" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip contentStyle={chartTooltipStyle} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
            )}
          </div>
        </motion.div>
      </div>

      {/* Charts Row 3: Views + Storage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-6"
        >
          <h3 className="text-white font-semibold mb-1">Views this week</h3>
          <p className="text-white/50 text-sm mb-4">Daily video views</p>
          <div className="h-64 w-full">
            {viewsData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-white/40 text-sm">No data</div>
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={viewsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="day" stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Bar dataKey="views" fill="#60a5fa" radius={[8, 8, 0, 0]} name="Views" />
              </BarChart>
            </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-6"
        >
          <h3 className="text-white font-semibold mb-1">Storage breakdown</h3>
          <p className="text-white/50 text-sm mb-4">Usage by content type (GB)</p>
          <div className="h-64 w-full">
            {storageBreakdown.length === 0 ? (
              <div className="h-full flex items-center justify-center text-white/40 text-sm">No data</div>
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={storageBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="name"
                >
                  {storageBreakdown.map((entry: { name: string; value: number; color: string }) => (
                    <Cell key={entry.name} fill={entry.color} stroke="rgba(10,10,15,0.8)" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip contentStyle={chartTooltipStyle} formatter={(value: number) => `${value} GB`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
            )}
          </div>
        </motion.div>
      </div>

      {/* Bottom: Activity + Top Videos + Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="xl:col-span-2 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm overflow-hidden flex flex-col min-h-0"
        >
          <div className="flex items-center justify-between p-5 border-b border-white/10 flex-shrink-0">
            <h3 className="text-white font-semibold flex items-center gap-2">
              <Activity className="w-5 h-5 text-violet-400" /> Recent activity
            </h3>
            <Link
              href="/admin/videos"
              className="text-violet-400 text-sm font-medium hover:text-violet-300 flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="flex-1 min-h-0 overflow-auto [scrollbar-gutter:stable]">
            <table className="w-full min-w-[400px] text-sm table-fixed">
              <thead className="sticky top-0 bg-[#0a0a0f]/95 backdrop-blur-sm border-b border-white/10 z-10">
                <tr>
                  <th className="w-[55%] px-5 py-3 text-left text-white/50 font-medium">Action</th>
                  <th className="w-[25%] px-5 py-3 text-left text-white/50 font-medium">User</th>
                  <th className="w-[20%] px-5 py-3 text-left text-white/50 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {activities.map((a: { id: number; action: string; user: string; time: string }) => (
                  <tr key={a.id} className="border-b border-white/5 hover:bg-white/[0.03] transition-colors">
                    <td className="w-[55%] px-5 py-3 text-white/90 truncate">{a.action}</td>
                    <td className="w-[25%] px-5 py-3 text-white/80 truncate">{a.user}</td>
                    <td className="w-[20%] px-5 py-3 text-white/50">{a.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="flex flex-col gap-4"
        >
          {/* Quick Actions */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-5">
            <h3 className="text-white font-semibold mb-4">Quick actions</h3>
            <div className="flex flex-col gap-2">
              {QUICK_ACTIONS.map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-violet-600/10 hover:border-violet-500/30 text-white font-medium transition-colors group"
                >
                  <Icon className="w-5 h-5 text-violet-400 group-hover:text-violet-300" />
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Top Videos */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-5 flex-1">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">Top videos</h3>
              <Link
                href="/admin/videos"
                className="text-violet-400 text-xs font-medium hover:text-violet-300"
              >
                See all
              </Link>
            </div>
            <div className="space-y-3">
              {topVideos.map((v: { id: string; title: string; views: number; topic: string }, i: number) => (
                <Link
                  key={v.id}
                  href={`/admin/videos/${v.id}`}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.04] transition-colors group"
                >
                  <span className="w-6 h-6 rounded-full bg-white/10 text-white/70 text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate group-hover:text-violet-300 transition-colors">
                      {v.title}
                    </p>
                    <p className="text-white/50 text-xs">{v.topic} · {v.views.toLocaleString()} views</p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-white/30 group-hover:text-violet-400 flex-shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
