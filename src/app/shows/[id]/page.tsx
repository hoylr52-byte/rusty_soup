import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ShowPage({ params }: Props) {
  const { id } = await params;

  const show = await prisma.show.findUnique({
    where: { id },
    include: {
      seasons: {
        orderBy: { number: "asc" },
        include: {
          episodes: {
            orderBy: { number: "asc" },
          },
        },
      },
      episodes: {
        orderBy: { number: "asc" },
      },
    },
  });

  if (!show) notFound();

  return (
    <div>
      <Link href="/" className="text-sm text-neutral-400 hover:text-white mb-6 inline-block">
        ← Back to library
      </Link>

      <div className="flex flex-col md:flex-row gap-8 mb-12">
        <div className="relative w-48 aspect-[2/3] rounded-lg overflow-hidden bg-neutral-800 flex-shrink-0">
          {show.posterUrl ? (
            <Image src={show.posterUrl} alt={show.title} fill className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-neutral-600">
              No poster
            </div>
          )}
        </div>

        <div>
          <div className="text-xs uppercase tracking-wider text-neutral-500 mb-2">
            {show.type}
          </div>
          <h1 className="text-3xl font-bold mb-3">{show.title}</h1>
          {show.description && (
            <p className="text-neutral-300 max-w-2xl leading-relaxed">{show.description}</p>
          )}
        </div>
      </div>

      {/* Seasons */}
      {show.seasons.length > 0 && (
        <div className="space-y-10">
          {show.seasons.map((season) => (
            <div key={season.id}>
              <h2 className="text-xl font-semibold mb-4">
                Season {season.number}
                {season.title && ` — ${season.title}`}
              </h2>
              <div className="grid gap-3">
                {season.episodes.map((ep) => (
                  <div
                    key={ep.id}
                    className="flex items-center gap-4 p-4 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-neutral-700 transition"
                  >
                    <div className="w-10 h-10 rounded bg-neutral-800 flex items-center justify-center text-sm font-medium text-neutral-400">
                      {ep.number}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">{ep.title}</h3>
                      {ep.description && (
                        <p className="text-sm text-neutral-500 truncate">{ep.description}</p>
                      )}
                    </div>
                    {ep.videoUrl ? (
                      <a
                        href={ep.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-white text-black text-sm font-medium rounded-md hover:bg-neutral-200 transition"
                      >
                        Play
                      </a>
                    ) : (
                      <span className="text-sm text-neutral-600">No video</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Direct episodes (for movies / shorts) */}
      {show.episodes.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">
            {show.type === "MOVIE" ? "Movie" : "Episodes"}
          </h2>
          <div className="grid gap-3">
            {show.episodes.map((ep) => (
              <div
                key={ep.id}
                className="flex items-center gap-4 p-4 rounded-lg bg-neutral-900 border border-neutral-800"
              >
                <div className="flex-1">
                  <h3 className="font-medium">{ep.title}</h3>
                  {ep.description && (
                    <p className="text-sm text-neutral-500">{ep.description}</p>
                  )}
                </div>
                {ep.videoUrl ? (
                  <a
                    href={ep.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-white text-black text-sm font-medium rounded-md hover:bg-neutral-200 transition"
                  >
                    Play
                  </a>
                ) : (
                  <span className="text-sm text-neutral-600">No video</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
