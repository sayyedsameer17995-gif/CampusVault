
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

type Resource = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  subject: string | null;
  branch: string | null;
  semester: string | null;
  file_path: string;
  file_name: string;
  uploader_id: string;
  created_at: string;
};

const categories = [
  "Study Notes",
  "Question Papers",
  "Question Banks",
  "Practicals",
  "Assignments",
  "Other",
];

export default function MyUploadsPage() {
  const supabase = createClient();
  const router = useRouter();

  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [userId, setUserId] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Study Notes");
  const [subject, setSubject] = useState("");
  const [branch, setBranch] = useState("CSE (AI & ML)");
  const [semester, setSemester] = useState("");

  useEffect(() => {
    async function loadMyUploads() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.push("/login");
        return;
      }

      setUserId(user.id);

      const { data, error: fetchError } = await supabase
        .from("resources")
        .select("*")
        .eq("uploader_id", user.id)
        .order("created_at", { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setResources((data || []) as Resource[]);
      }

      setLoading(false);
    }

    loadMyUploads();
  }, [router, supabase]);

  function startEditing(resource: Resource) {
    setEditingId(resource.id);
    setTitle(resource.title);
    setDescription(resource.description || "");
    setCategory(resource.category);
    setSubject(resource.subject || "");
    setBranch(resource.branch || "");
    setSemester(resource.semester || "");
    setError("");
    setNotice("");
  }

  function cancelEditing() {
    setEditingId(null);
    setError("");
  }

  async function saveChanges(resourceId: string) {
    if (!title.trim()) {
      setError("Resource title is required.");
      return;
    }

    if (!userId) {
      setError("Please log in again.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    const { data, error: updateError } = await supabase
      .from("resources")
      .update({
        title: title.trim(),
        description: description.trim(),
        category,
        subject: subject.trim(),
        branch: branch.trim(),
        semester,
      })
      .eq("id", resourceId)
      .eq("uploader_id", userId)
      .select()
      .single();

    if (updateError) {
      setError("Update failed: " + updateError.message);
    } else {
      setResources((previous) =>
        previous.map((resource) =>
          resource.id === resourceId ? (data as Resource) : resource
        )
      );

      setEditingId(null);
      setNotice("Resource updated successfully!");
    }

    setSaving(false);
  }

  async function downloadResource(resource: Resource) {
    const { data, error: downloadError } = await supabase.storage
      .from("campusvault-files")
      .createSignedUrl(resource.file_path, 60);

    if (downloadError) {
      setError("Download failed: " + downloadError.message);
      return;
    }

    window.open(data.signedUrl, "_blank");
  }

  async function deleteResource(resource: Resource) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${resource.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(resource.id);
    setError("");
    setNotice("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user || user.id !== resource.uploader_id) {
        throw new Error("You are not authorized to delete this resource.");
      }

      const { error: databaseError } = await supabase
        .from("resources")
        .delete()
        .eq("id", resource.id)
        .eq("uploader_id", user.id);

      if (databaseError) {
        throw new Error("Database deletion failed: " + databaseError.message);
      }

      setResources((previous) =>
        previous.filter((item) => item.id !== resource.id)
      );

      const { error: storageError } = await supabase.storage
        .from("campusvault-files")
        .remove([resource.file_path]);

      if (storageError) {
        setError(
          "Resource record deleted, but PDF cleanup failed: " +
            storageError.message
        );
      } else {
        setNotice("Resource and PDF deleted successfully!");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <main className="min-h-dvh flex items-center justify-center bg-zinc-50 px-4 text-center">
        <p className="text-sm sm:text-base text-zinc-600">
          Loading your uploads...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-zinc-50 px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-5xl">

        <div className="mb-6 sm:mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900">
              My Uploads
            </h1>

            <p className="mt-2 text-sm sm:text-base text-zinc-600">
              Manage the resources you have shared on CampusVault.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex w-fit items-center justify-center rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
          >
            ← Back to Home
          </Link>
        </div>

        {error && (
          <p className="mb-5 break-words rounded-lg bg-red-100 p-3 sm:p-4 text-sm sm:text-base text-red-700">
            {error}
          </p>
        )}

        {notice && (
          <p className="mb-5 break-words rounded-lg bg-green-100 p-3 sm:p-4 text-sm sm:text-base text-green-700">
            {notice}
          </p>
        )}

        {resources.length === 0 ? (
          <div className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-8 text-center">
            <h2 className="text-lg sm:text-xl font-semibold text-zinc-800">
              No uploads yet
            </h2>

            <p className="mt-2 text-sm sm:text-base text-zinc-600">
              Resources you upload will appear here.
            </p>

            <Link
              href="/upload"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2 text-sm sm:text-base text-white hover:bg-blue-700"
            >
              Upload a Resource
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            {resources.map((resource) => (
              <div
                key={resource.id}
                className="min-w-0 rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 shadow-sm"
              >
                {editingId === resource.id ? (
                  <div className="space-y-4">

                    <h2 className="text-lg sm:text-xl font-bold text-zinc-900">
                      Edit Resource
                    </h2>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-zinc-800">
                        Title
                      </label>

                      <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full min-w-0 rounded-lg border border-zinc-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-zinc-800">
                        Description
                      </label>

                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                        className="w-full min-w-0 resize-y rounded-lg border border-zinc-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-zinc-800">
                        Category
                      </label>

                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full min-w-0 rounded-lg border border-zinc-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      >
                        {categories.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-zinc-800">
                        Subject
                      </label>

                      <input
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full min-w-0 rounded-lg border border-zinc-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-zinc-800">
                        Branch
                      </label>

                      <input
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                        className="w-full min-w-0 rounded-lg border border-zinc-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-zinc-800">
                        Semester
                      </label>

                      <select
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        className="w-full min-w-0 rounded-lg border border-zinc-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="">Select Semester</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((number) => (
                          <option key={number} value={String(number)}>
                            Semester {number}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <button
                        onClick={() => saveChanges(resource.id)}
                        disabled={saving}
                        className="w-full rounded-lg bg-blue-600 px-3 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        {saving ? "Saving..." : "Save Changes"}
                      </button>

                      <button
                        onClick={cancelEditing}
                        disabled={saving}
                        className="w-full rounded-lg bg-zinc-200 px-3 py-3 text-sm font-medium text-zinc-800 hover:bg-zinc-300 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                      <span className="max-w-full break-words rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                        {resource.category}
                      </span>

                      <span className="shrink-0 text-xs text-zinc-500">
                        {new Date(resource.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <h2 className="break-words text-lg font-semibold text-zinc-900">
                      {resource.title}
                    </h2>

                    <p className="mt-2 break-words text-sm text-zinc-600">
                      {resource.description || "No description provided."}
                    </p>

                    <div className="mt-3 space-y-1 text-sm text-zinc-500">
                      {resource.subject && (
                        <p className="break-words">
                          Subject: {resource.subject}
                        </p>
                      )}

                      {resource.branch && (
                        <p className="break-words">
                          Branch: {resource.branch}
                        </p>
                      )}

                      {resource.semester && (
                        <p>Semester: {resource.semester}</p>
                      )}

                      <p className="break-all">
                        File: {resource.file_name}
                      </p>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <button
                        onClick={() => downloadResource(resource)}
                        className="w-full rounded-lg bg-blue-600 px-3 py-3 text-sm font-medium text-white hover:bg-blue-700"
                      >
                        Download
                      </button>

                      <button
                        onClick={() => startEditing(resource)}
                        className="w-full rounded-lg bg-amber-500 px-3 py-3 text-sm font-medium text-white hover:bg-amber-600"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => deleteResource(resource)}
                        disabled={deletingId === resource.id}
                        className="w-full rounded-lg bg-red-600 px-3 py-3 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {deletingId === resource.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
