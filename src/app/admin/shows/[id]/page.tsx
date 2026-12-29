"use client";

import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

type Episode = {
  id: string;
  number: number;
  title: string;
  description: string | null;
  videoUrl: string | null;
};

type Season = {
  id: string;
  number: number;
  title: string | null;
  episodes: Episode[];
};

type Show = {
  id: string;
  title: string;
  type: string;
  seasons: Season[];
  episodes: Episode[];
};

export default function ManageShowPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const showId = params.id as string;

  const [show, setShow] = useState<Show | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Season form
  const [seasonNumber, setSeasonNumber] = useState(1);
  const [seasonTitle, setSeasonTitle] = useState("");

  // Episode form
  const [selectedSeasonId, setSelectedSeasonId] = useState("");
  const [epNumber, setEpNumber] = useState(1);
  const [epTitle, setEpTitle] = useState("");
  const [epDescription, setEpDescription] = useState("");
  const [epVideoUrl, setEpVideoUrl] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    else if (status === "authenticated" && session?.user?.role !== "ADMIN") router.push("/");
  }, [status, session, router]);

  async function loadShow() {
    const res = await fetch(`/api/admin/shows/${showId}`);
    if (res.ok) {
      const data = await res.json();
      setShow(data);
      if (data.seasons.length > 0 && !selectedSeasonId) {
        setSelectedSeasonId(data.seasons[0].id);
      }
    }
    setLoading(false);
  }

  useEffect(() => {
    if (session?.user?.role === "ADMIN" && showId) {
      loadShow();
    }
  }, [session, showId]);

  async function addSeason(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    const res = await fetch(`/api/admin/shows/${showId}/seasons`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ number: seasonNumber, title: seasonTitle }),
    });

    if (res.ok) {
      setMessage("Season added!");
      setSeasonTitle("");
      setSeasonNumber((n) => n + 1);
      loadShow();
    } else {
      const data = await res.json();
      setMessage(data.error || "Failed");
    }
  }

  async function addEpisode(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    const res = await fetch(`/api/admin/shows/${showId}/episodes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        seasonId: selectedSeasonId || null,
        number: epNumber,
        title: epTitle,
        description: epDescription,
        videoUrl: epVideoUrl,
      }),
    });

    if (res.ok) {
      setMessage("Episode added!");
      setEpTitle("");
      setEpDescription("");
      setEpVideoUrl("");
      setEpNumber((n) => n + 1);
      loadShow();
    } else {
      const data = await res.json();
      setMessage(data.error || "Failed");
    }
  }

  if (status === "loading" || loading) {
    return <div className="text-center py-20 text-neutral-500">Loading...</div>;
  }

  if (!show) {
    return <div className="text-center py-20">Show not found</div>;
  }

  return (
    <div>
      <Link href="/admin" className="text-sm text-neutral-400 hover:text-white mb-6 inline-block">
        ← Back to Admin
      </Link>

      <h1 className="text-3xl font-bold mb-1">{show.title}</h1>
      <p className="text-neutral-400 mb-8 capitalize">{show.type.toLowerCase()}</p>

      {message && (
        <div className="mb-6 text-sm text-emerald-400 bg-emerald-900/20 border border-emerald-800 px-4 py-2 rounded">
          {message}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Add Season */}
        <section className="p-6 rounded-xl bg-neutral-900 border border-neutral-800">
          <h2 className="text-lg font-semibold mb-4">Add Season</h2>
          <form onSubmit={addSeason} className="space-y-3">
            <div>
              <label className="block text-sm text-neutral-400 mb-1">Season Number</label>
              <input
                type="number"
                min={1}
                value={seasonNumber}
                onChange={(e) => setSeasonNumber(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-700 rounded-md px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm text-neutral-400 mb-1">Season Title (optional)</label>
              <input
                type="text"
                value={seasonTitle}
                onChange={(e) => setSeasonTitle(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 rounded-md px-3 py-2"
                placeholder="e.g. Season 1"
              />
            </div>
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              Add Season
            </button>
          </form>
        </section>

        {/* Add Episode */}
        <section className="p-6 rounded-xl bg-neutral-900 border border-neutral-800">
          <h2 className="text-lg font-semibold mb-4">Add Episode</h2>
          <form onSubmit={addEpisode} className="space-y-3">
            {show.seasons.length > 0 && (
              <div>
                <label className="block text-sm text-neutral-400 mb-1">Season</label>
                <select
                  value={selectedSeasonId}
                  onChange={(e) => setSelectedSeasonId(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-md px-3 py-2"
                >
                  <option value="">No season (for movies/shorts)</option>
                  {show.seasons.map((s) => (
                    <option key={s.id} value={s.id}>
                      Season {s.number} {s.title ? `— ${s.title}` : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm text-neutral-400 mb-1">Episode Number</label>
              <input
                type="number"
                min={1}
                value={epNumber}
                onChange={(e) => setEpNumber(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-700 rounded-md px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm text-neutral-400 mb-1">Title *</label>
              <input
                type="text"
                value={epTitle}
                onChange={(e) => setEpTitle(e.target.value)}
                required
                className="w-full bg-neutral-950 border border-neutral-700 rounded-md px-3 py-2"
                placeholder="Episode title"
              />
            </div>

            <div>
              <label className="block text-sm text-neutral-400 mb-1">Description</label>
              <textarea
                value={epDescription}
                onChange={(e) => setEpDescription(e.target.value)}
                rows={2}
                className="w-full bg-neutral-950 border border-neutral-700 rounded-md px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm text-neutral-400 mb-1">Video URL</label>
              <input
                type="url"
                value={epVideoUrl}
                onChange={(e) => setEpVideoUrl(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-700 rounded-md px-3 py-2"
                placeholder="https://... or /uploads/video.mp4"
              />
              <p className="text-xs text-neutral-500 mt-1">
                Direct link to the video file (mp4, etc.)
              </p>
            </div>

            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              Add Episode
            </button>
          </form>
        </section>
      </div>

      {/* Current content */}
      <section className="mt-12">
        <h2 className="text-xl font-semibold mb-4">Current Content</h2>

        {show.seasons.length === 0 && show.episodes.length === 0 && (
          <p className="text-neutral-500">No seasons or episodes yet.</p>
        )}

        {show.seasons.map((season) => (
          <div key={season.id} className="mb-8">
            <h3 className="font-medium text-lg mb-3">
              Season {season.number} {season.title && `— ${season.title}`}
            </h3>
            <div className="space-y-2">
              {season.episodes.map((ep) => (
                <div
                  key={ep.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-neutral-900 border border-neutral-800 text-sm"
                >
                  <span className="w-8 text-neutral-500">{ep.number}.</span>
                  <span className="flex-1">{ep.title}</span>
                  {ep.videoUrl ? (
                    <span className="text-emerald-400 text-xs">Has video</span>
                  ) : (
                    <span className="text-neutral-600 text-xs">No video</span>
                  )}
                </div>
              ))}
              {season.episodes.length === 0 && (
                <p className="text-sm text-neutral-600">No episodes in this season yet</p>
              )}
            </div>
          </div>
        ))}

        {show.episodes.length > 0 && (
          <div>
            <h3 className="font-medium text-lg mb-3">Direct Episodes / Movie</h3>
            <div className="space-y-2">
              {show.episodes.map((ep) => (
                <div
                  key={ep.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-neutral-900 border border-neutral-800 text-sm"
                >
                  <span className="w-8 text-neutral-500">{ep.number}.</span>
                  <span className="flex-1">{ep.title}</span>
                  {ep.videoUrl ? (
                    <span className="text-emerald-400 text-xs">Has video</span>
                  ) : (
                    <span className="text-neutral-600 text-xs">No video</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
