
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function RegisterPage() {
  const supabase = createClient();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setIsError(false);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    });

    setLoading(false);

    if (error) {
      setIsError(true);
      setMessage(error.message);
      return;
    }

    setMessage(
      data.session
        ? "Account created successfully!"
        : "Registration successful! Please check your email to verify your account."
    );
  }

  return (
    <main className="min-h-dvh bg-slate-950 text-white flex items-center justify-center px-4 py-8 sm:p-6">
      <div className="w-full max-w-md bg-slate-900 p-5 sm:p-8 rounded-2xl border border-slate-800 shadow-xl">

        <div className="mb-7 text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold text-blue-400 mb-2">
            Join CampusVault
          </h1>

          <p className="text-sm sm:text-base text-slate-400">
            Create your student account and start sharing knowledge.
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Full Name
            </label>

            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
              className="w-full min-w-0 p-3.5 rounded-lg bg-slate-800 border border-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-base"
            />
          </div>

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
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
              className="w-full min-w-0 p-3.5 rounded-lg bg-slate-800 border border-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-base"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 p-3.5 rounded-lg font-semibold text-base transition disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

        </form>

        {message && (
          <p
            className={`mt-5 text-sm break-words ${
              isError ? "text-red-400" : "text-blue-300"
            }`}
          >
            {message}
          </p>
        )}

        <p className="mt-6 text-center text-slate-400 text-sm">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-blue-400 hover:underline font-medium"
          >
            Login
          </Link>
        </p>

      </div>
    </main>
  );
}
