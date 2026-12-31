
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function ProfilePage() {
  const supabase = createClient();

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("1");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = "/login";
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        setMessage(error.message);
      } else {
        setName(data?.full_name || user.user_metadata?.full_name || "");
        setBio(data?.bio || "");
        setBranch(data?.branch || "");
        setSemester(String(data?.semester || "1"));
      }

      setLoading(false);
    }

    loadProfile();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setMessage("Please log in first.");
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        full_name: name,
        bio,
        branch,
        semester: Number(semester),
        updated_at: new Date().toISOString(),
      });

    setSaving(false);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Profile updated successfully!");
    }
  }

  if (loading) {
    return (
      <main className="min-h-dvh bg-slate-950 text-white flex items-center justify-center px-4">
        <p className="text-slate-300 text-sm sm:text-base">
          Loading profile...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-slate-950 text-white px-4 py-6 sm:px-6 sm:py-10">
      <div className="w-full max-w-xl mx-auto">

        <Link
          href="/"
          className="inline-block text-sm sm:text-base text-blue-400 hover:text-blue-300 hover:underline"
        >
          ← Back to CampusVault
        </Link>

        <h1 className="text-2xl sm:text-3xl font-bold mt-7 sm:mt-8">
          My Profile
        </h1>

        <p className="text-sm sm:text-base text-slate-400 mt-2">
          Manage your student information.
        </p>

        <form
          onSubmit={handleSave}
          className="mt-6 sm:mt-8 space-y-5 rounded-xl sm:rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-6"
        >
          <div>
            <label
              htmlFor="fullName"
              className="block mb-2 text-sm sm:text-base font-medium"
            >
              Full Name
            </label>

            <input
              id="fullName"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-w-0 rounded-lg bg-slate-800 border border-slate-700 p-3 text-sm sm:text-base outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="bio"
              className="block mb-2 text-sm sm:text-base font-medium"
            >
              Bio
            </label>

            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell other students about yourself..."
              rows={4}
              className="w-full min-w-0 resize-y rounded-lg bg-slate-800 border border-slate-700 p-3 text-sm sm:text-base outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="branch"
              className="block mb-2 text-sm sm:text-base font-medium"
            >
              Branch
            </label>

            <input
              id="branch"
              type="text"
              required
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              placeholder="Example: CSE (AI & ML)"
              className="w-full min-w-0 rounded-lg bg-slate-800 border border-slate-700 p-3 text-sm sm:text-base outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="semester"
              className="block mb-2 text-sm sm:text-base font-medium"
            >
              Semester
            </label>

            <select
              id="semester"
              required
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="w-full min-w-0 rounded-lg bg-slate-800 border border-slate-700 p-3 text-sm sm:text-base outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>
          </div>

          {message && (
            <p className="text-sm text-blue-300 break-words">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-blue-600 p-3 text-sm sm:text-base font-semibold hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 transition-colors"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>
    </main>
  );
}
