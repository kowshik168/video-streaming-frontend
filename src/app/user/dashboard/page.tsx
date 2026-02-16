"use client";

import { motion } from "framer-motion";
import { Film, BookOpen, Clock, CheckCircle } from "lucide-react";

const fadeUp = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 } };

const STAT_LABELS = [
  { label: "Total Videos Watched", icon: Film },
  { label: "Topics Enrolled", icon: BookOpen },
  { label: "Last Login", icon: Clock },
  { label: "Completed Videos", icon: CheckCircle },
];

export default function UserDashboard() {
  const recent: { title: string; status: string }[] = [];

  return (
    <div className="flex flex-col gap-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-6"
      >
        <h2 className="text-xl font-semibold text-white">Welcome back</h2>
        <p className="text-white/50 mt-1 text-sm">
          Here’s your activity overview
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_LABELS.map((item, i) => (
          <motion.div
            key={item.label}
            variants={fadeUp}
            initial="initial"
            animate="animate"
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-white/50 text-sm font-medium">
                {item.label}
              </span>
              <item.icon className="w-5 h-5 text-violet-400/80" />
            </div>
            <p className="text-2xl font-bold text-white">—</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-6"
      >
        <h3 className="text-white font-semibold mb-4">Recently watched</h3>
        <div className="space-y-3">
          {recent.length === 0 ? (
            <p className="text-white/40 text-sm py-6 text-center">No recently watched videos</p>
          ) : (
            recent.map((v, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
              >
                <p className="text-white text-sm font-medium">{v.title}</p>
                <span className="text-xs text-emerald-400/90">{v.status}</span>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
}
