"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShieldAlert, LogIn } from "lucide-react";

const REDIRECT_SECONDS = 5;

export default function UnauthorizedPage() {
  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          window.location.href = "/login";
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white overflow-hidden font-[var(--font-geist-sans)]">
      <div
        className="fixed inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)`,
          backgroundSize: "64px 64px",
        }}
      />
      <div className="fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-violet-600/20 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-amber-500/10 blur-[100px] pointer-events-none" />

      <main className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center max-w-md"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-amber-500/20 border border-amber-500/40 mb-6"
          >
            <ShieldAlert className="w-10 h-10 text-amber-400" strokeWidth={1.5} />
          </motion.div>

          <h1 className="text-2xl font-bold text-white mb-2">
            Unauthorized access
          </h1>
          <p className="text-white/50 text-lg mb-6">
            You don’t have permission to view this page. Please sign in with an
            allowed account.
          </p>

          <p className="text-amber-400/90 text-sm font-medium mb-8">
            Redirecting to login in {secondsLeft} second
            {secondsLeft !== 1 ? "s" : ""}…
          </p>

          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold px-6 py-3 transition-colors shadow-lg shadow-violet-600/25"
          >
            <LogIn className="w-5 h-5" />
            Sign in now
          </Link>
        </motion.div>
      </main>
    </div>
  );
}
