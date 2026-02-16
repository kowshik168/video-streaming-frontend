"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Film,
  Upload,
  Shield,
  Play,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
};
const stagger = {
  animate: { transition: { staggerChildren: 0.08, delayChildren: 0.2 } },
};

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white overflow-hidden font-[var(--font-geist-sans)]">
      {/* Subtle grid background */}
      <div
        className="fixed inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)`,
          backgroundSize: "64px 64px",
        }}
      />

      {/* Gradient orbs */}
      <div className="fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-violet-600/20 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-amber-500/10 blur-[100px] pointer-events-none" />

      <header className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-2"
        >
          <div className="p-1.5 rounded-lg bg-violet-600/20 border border-violet-500/30">
            <Film className="w-5 h-5 text-violet-400" />
          </div>
          <span className="font-semibold text-lg tracking-tight">
            Video Stream
          </span>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3"
        >
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium text-white/80 transition-colors"
          >
            Sign up
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-sm font-medium text-white/90 transition-colors"
          >
            Sign in
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-6 pt-16 pb-24">
        {/* Hero */}
        <motion.section
          variants={stagger}
          initial="initial"
          animate="animate"
          className="text-center max-w-3xl mx-auto mb-24"
        >
          <motion.div
            variants={fadeUp}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/15 border border-violet-500/25 text-violet-300 text-sm font-medium mb-6"
          >
            <Sparkles className="w-4 h-4" />
            Your video platform, simplified
          </motion.div>
          <motion.h1
            variants={fadeUp}
            className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-[1.1] mb-6"
          >
            Stream, manage, and share{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-amber-400">
              video
            </span>{" "}
            in one place
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="text-lg sm:text-xl text-white/60 leading-relaxed mb-10"
          >
            Watch curated content as a viewer or upload and manage videos as an
            admin. Secure, fast, and built for teams.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-wrap justify-center gap-4">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-violet-600 hover:bg-violet-500 text-white font-semibold transition-colors shadow-lg shadow-violet-600/25"
            >
              <Play className="w-5 h-5" />
              Get started
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/90 font-medium transition-colors"
            >
              See how it works
            </a>
          </motion.div>
        </motion.section>

        {/* Features */}
        <motion.section
          id="features"
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mb-24"
        >
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-white mb-3">
            Everything you need
          </h2>
          <p className="text-center text-white/50 max-w-xl mx-auto mb-14">
            Whether you’re watching or managing content, the platform adapts to
            your role.
          </p>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Film,
                title: "Watch & learn",
                description:
                  "Browse and stream videos with a clean, distraction-free experience. Pick up where you left off and track your progress.",
                gradient: "from-violet-500/20 to-violet-600/5",
                border: "border-violet-500/20",
                iconBg: "bg-violet-500/20",
                iconColor: "text-violet-400",
              },
              {
                icon: Upload,
                title: "Upload & manage",
                description:
                  "Admins can upload videos, edit metadata, and organize content. Full control over your library from one dashboard.",
                gradient: "from-amber-500/20 to-amber-600/5",
                border: "border-amber-500/20",
                iconBg: "bg-amber-500/20",
                iconColor: "text-amber-400",
              },
              {
                icon: Shield,
                title: "Secure & reliable",
                description:
                  "Role-based access keeps content and admin tools protected. Stream with confidence.",
                gradient: "from-emerald-500/20 to-emerald-600/5",
                border: "border-emerald-500/20",
                iconBg: "bg-emerald-500/20",
                iconColor: "text-emerald-400",
              },
            ].map((item, i) => (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className={`rounded-2xl p-6 bg-gradient-to-b ${item.gradient} border ${item.border} backdrop-blur-sm`}
              >
                <div
                  className={`inline-flex p-3 rounded-xl ${item.iconBg} mb-4`}
                >
                  <item.icon className={`w-6 h-6 ${item.iconColor}`} />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-white/60 text-sm leading-relaxed">
                  {item.description}
                </p>
              </motion.article>
            ))}
          </div>
        </motion.section>

        {/* CTA strip */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="rounded-2xl p-8 sm:p-10 bg-gradient-to-r from-violet-600/30 to-amber-600/20 border border-white/10 text-center"
        >
          <h2 className="text-2xl font-bold text-white mb-2">
            Ready to get started?
          </h2>
          <p className="text-white/70 mb-6 max-w-md mx-auto">
            Create a free account to watch videos, or sign in if you already have one.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-violet-900 font-semibold hover:bg-white/95 transition-colors"
            >
              Sign up
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 text-white font-medium hover:bg-white/15 border border-white/20 transition-colors"
            >
              Sign in
            </Link>
          </div>
        </motion.section>
      </main>

      <footer className="relative z-10 border-t border-white/5 py-6">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-white/50 text-sm">
            <Film className="w-4 h-4" />
            Video Streaming Platform
          </div>
          <div className="flex gap-6 text-sm text-white/40">
            <Link href="/signup" className="hover:text-white/70 transition-colors">
              Sign up
            </Link>
            <Link href="/login" className="hover:text-white/70 transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
