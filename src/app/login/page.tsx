
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <main className="min-h-dvh bg-slate-950 text-white flex items-center justify-center px-4 py-8 sm:p-6">
      <div className="w-full max-w-md bg-slate-900 p-5 sm:p-8 rounded-2xl border border-slate-800 shadow-xl">

        <div className="mb-7 text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold text-blue-400 mb-2">
            Welcome Back
          </h1>

          <p className="text-sm sm:text-base text-slate-400">
            Login to your CampusVault account.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Email Address
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              className="w-full min-w-0 p-3.5 rounded-lg bg-slate-800 border border-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-base"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="w-full min-w-0 p-3.5 rounded-lg bg-slate-800 border border-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-base"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 p-3.5 rounded-lg font-semibold text-base transition disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        {message && (
          <p className="mt-5 text-sm text-red-400 break-words">
            {message}
          </p>
        )}

        <p className="mt-6 text-center text-slate-400 text-sm">
          Don't have an account?{" "}
          <Link
            href="/register"
            className="text-blue-400 hover:underline font-medium"
          >
            Register
          </Link>
        </p>

      </div>
    </main>
  );
}
