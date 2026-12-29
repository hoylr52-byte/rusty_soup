import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";

export const dynamic = "force-dynamic";

async function getShows() {
  return prisma.show.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      seasons: {
        include: {
          episodes: true,
        },
      },
      episodes: true,
    },
  });
}

export default async function HomePage() {
  const shows = await getShows();

  return (
    <div>
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">Your Library</h1>
        <p className="text-neutral-400">Shows, movies, comics & shorts</p>
      </div>

      {shows.length === 0 ? (
        <div className="text-center py-20 text-neutral-500">
          <p className="text-lg mb-2">No content yet</p>
          <p className="text-sm">Admins can add shows from the Admin panel</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {shows.map((show) => {
            const episodeCount =
              show.seasons.reduce((acc, s) => acc + s.episodes.length, 0) +
              show.episodes.length;

            return (
              <Link
                key={show.id}
                href={`/shows/${show.id}`}
                className="group block"
              >
                <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-neutral-800 mb-3">
                  {show.posterUrl ? (
                    <Image
                      src={show.posterUrl}
                      alt={show.title}
                      fill
                      className="object-cover group-hover:scale-105 transition duration-300"
                      sizes="(max-width: 768px) 50vw, 20vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-neutral-600 text-sm">
                      No poster
                    </div>
                  )}
                  <div className="absolute top-2 right-2 bg-black/70 text-xs px-2 py-1 rounded capitalize">
                    {show.type.toLowerCase()}
                  </div>
                </div>
                <h3 className="font-medium text-sm group-hover:text-white transition line-clamp-2">
                  {show.title}
                </h3>
                <p className="text-xs text-neutral-500 mt-1">
                  {episodeCount} {episodeCount === 1 ? "item" : "items"}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
