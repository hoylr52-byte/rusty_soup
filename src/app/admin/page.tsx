"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

type Show = {
  id: string;
  title: string;
  type: string;
  seasons: { id: string; number: number; title: string | null; episodes: { id: string }[] }[];
  episodes: { id: string }[];
};

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [shows, setShows] = useState<Show[]>([]);
  const [loading, setLoading] = useState(true);

  // New Show form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("SHOW");
  const [posterUrl, setPosterUrl] = useState("");
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated" && session?.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [status, session, router]);

  async function loadShows() {
    const res = await fetch("/api/admin/shows");
    if (res.ok) {
      const data = await res.json();
      setShows(data);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (session?.user?.role === "ADMIN") {
      loadShows();
    }
  }, [session]);

  async function createShow(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setMessage("");

    const res = await fetch("/api/admin/shows", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, type, posterUrl }),
    });

    setCreating(false);

    if (res.ok) {
      setTitle("");
      setDescription("");
      setPosterUrl("");
      setMessage("Show created! Now add seasons & episodes below.");
      loadShows();
    } else {
      const data = await res.json();
      setMessage(data.error || "Failed to create");
    }
  }

  if (status === "loading" || loading) {
    return <div className="text-center py-20 text-neutral-500">Loading...</div>;
  }

  if (session?.user?.role !== "ADMIN") {
    return null;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Admin Panel</h1>
      <p className="text-neutral-400 mb-10">Add and manage shows, seasons & episodes</p>

      {/* Create Show */}
      <section className="mb-12 p-6 rounded-xl bg-neutral-900 border border-neutral-800">
        <h2 className="text-xl font-semibold mb-4">Add New Show / Movie / Comic / Short</h2>

        <form onSubmit={createShow} className="space-y-4 max-w-xl">
          <div>
            <label className="block text-sm text-neutral-400 mb-1">Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-neutral-950 border border-neutral-700 rounded-md px-3 py-2 focus:outline-none focus:border-neutral-500"
              placeholder="e.g. Breaking Bad"
            />
          </div>

          <div>
            <label className="block text-sm text-neutral-400 mb-1">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-700 rounded-md px-3 py-2 focus:outline-none focus:border-neutral-500"
            >
              <option value="SHOW">TV Show</option>
              <option value="MOVIE">Movie</option>
              <option value="COMIC">Comic</option>
              <option value="SHORT">Short</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-neutral-400 mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-neutral-950 border border-neutral-700 rounded-md px-3 py-2 focus:outline-none focus:border-neutral-500"
              placeholder="Optional description..."
            />
          </div>

          <div>
            <label className="block text-sm text-neutral-400 mb-1">Poster URL</label>
            <input
              type="url"
              value={posterUrl}
              onChange={(e) => setPosterUrl(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-700 rounded-md px-3 py-2 focus:outline-none focus:border-neutral-500"
              placeholder="https://example.com/poster.jpg"
            />
            <p className="text-xs text-neutral-500 mt-1">
              Paste a direct image link for now. (File upload can be added later)
            </p>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-5 py-2.5 rounded-md transition disabled:opacity-50"
          >
            {creating ? "Creating..." : "Create Show"}
          </button>

          {message && (
            <p className="text-sm text-emerald-400 mt-2">{message}</p>
          )}
        </form>
      </section>

      {/* Existing Shows */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Your Shows</h2>

        {shows.length === 0 ? (
          <p className="text-neutral-500">No shows yet. Create one above.</p>
        ) : (
          <div className="space-y-4">
            {shows.map((show) => (
              <div
                key={show.id}
                className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-between"
              >
                <div>
                  <h3 className="font-medium text-lg">{show.title}</h3>
                  <p className="text-sm text-neutral-400 capitalize">
                    {show.type.toLowerCase()} · {show.seasons.length} seasons ·{" "}
                    {show.seasons.reduce((a, s) => a + s.episodes.length, 0) + show.episodes.length}{" "}
                    episodes
                  </p>
                </div>
                <Link
                  href={`/admin/shows/${show.id}`}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-md text-sm font-medium transition"
                >
                  Manage Seasons & Episodes →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
