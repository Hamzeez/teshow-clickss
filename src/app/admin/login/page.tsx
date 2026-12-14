"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0C0B0A] text-[#F4F1EA] flex flex-col items-center justify-center px-5 py-16">
      <div className="w-full max-w-md border border-white/10 bg-[#151412] p-8 sm:p-10">
        <div className="flex flex-col items-center text-center pb-8 border-b border-white/10">
          <BrandLogo variant="light" size="md" />
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.24em] text-[#A66A38] inline-flex items-center gap-1.5">
            <Lock className="w-3 h-3" /> Studio Administration
          </p>
          <h1
            className="mt-2 text-3xl font-normal"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Sign In to Manage Portfolio
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#A69F95] mb-2"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@teshow-clickss.com"
              className="w-full bg-[#0C0B0A] border border-white/15 px-3.5 py-3 text-sm text-white focus:border-[#A66A38] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#A69F95] mb-2"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-[#0C0B0A] border border-white/15 px-3.5 py-3 text-sm text-white focus:border-[#A66A38] focus:outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs text-red-300 bg-red-950/50 border border-red-500/30 p-3"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#F4F1EA] text-[#0C0B0A] hover:bg-[#A66A38] hover:text-white disabled:opacity-50 py-3.5 text-xs font-mono uppercase tracking-[0.2em] transition-colors cursor-pointer"
          >
            {loading ? "Authenticating..." : "Enter Studio Admin"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/10 text-center">
          <Link
            href="/"
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A69F95] hover:text-white"
          >
            &larr; Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
