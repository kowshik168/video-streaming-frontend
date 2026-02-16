"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Film, Mail, Lock, LogIn } from "lucide-react";
import { login } from "@/lib/api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage("");

    try {
      const data = await login(email, password);
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.user.role);
        localStorage.setItem("email_id", data.user.email_id);
        localStorage.setItem("user_name", data.user.user_name);

        const maxAge = 60 * 60 * 24; // 1 day
        document.cookie = `auth_token=${encodeURIComponent(data.token)}; path=/; max-age=${maxAge}; samesite=strict`;

        setMessage("Login successful! Redirecting...");
        setMessageType("success");

        setTimeout(() => {
          if (data.user.role === "admin") {
            window.location.href = "/admin/dashboard";
          } else {
            window.location.href = "/user/dashboard";
          }
        }, 1500);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Invalid email or password.");
      setMessageType("error");
      setIsSubmitting(false);
    }

    setTimeout(() => setMessage(""), 4000);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white overflow-hidden font-[var(--font-geist-sans)]">
      {/* Grid background */}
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
        <Link
          href="/"
          className="flex items-center gap-2 text-white/90 hover:text-white transition-colors"
        >
          <div className="p-1.5 rounded-lg bg-violet-600/20 border border-violet-500/30">
            <Film className="w-5 h-5 text-violet-400" />
          </div>
          <span className="font-semibold text-lg tracking-tight">
            Video Stream
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/signup"
            className="text-sm font-medium text-white/60 hover:text-white/90 transition-colors"
          >
            Create account
          </Link>
          <Link
            href="/"
            className="text-sm font-medium text-white/60 hover:text-white/90 transition-colors"
          >
            ← Back to home
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex min-h-[calc(100vh-80px)] flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-sm"
        >
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">
              Welcome back
            </h1>
            <p className="text-white/50 text-sm">
              Sign in to stream videos or manage your library
            </p>
          </div>

          <motion.form
            onSubmit={handleLogin}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8 shadow-2xl"
          >
            <div className="space-y-5">
              <label className="block">
                <span className="sr-only">Email</span>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 pointer-events-none" />
                  <input
                    type="email"
                    placeholder="Email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-colors"
                  />
                </div>
              </label>

              <label className="block">
                <span className="sr-only">Password</span>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 pointer-events-none" />
                  <input
                    type="password"
                    placeholder="Password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-colors"
                  />
                </div>
              </label>
            </div>

            <motion.button
              type="submit"
              disabled={isSubmitting}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 disabled:pointer-events-none text-white font-semibold shadow-lg shadow-violet-600/25 transition-colors"
            >
              {isSubmitting ? (
                <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign in
                </>
              )}
            </motion.button>

            <p className="mt-5 text-center text-xs text-white/40">
              Use your existing account. New?{" "}
              <Link href="/signup" className="text-violet-400 hover:text-violet-300">
                Create an account
              </Link>
            </p>
          </motion.form>
        </motion.div>
      </main>

      <AnimatePresence>
        {message && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.25 }}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-5 py-3 rounded-xl shadow-xl text-sm font-medium ${
              messageType === "success"
                ? "bg-emerald-500/95 text-white border border-emerald-400/30"
                : "bg-red-500/95 text-white border border-red-400/30"
            }`}
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
