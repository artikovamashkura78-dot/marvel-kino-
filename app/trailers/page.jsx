import React from 'react';
import prisma from '@/lib/prisma';
import TrailersView from '@/components/TrailersView';

export const revalidate = 60;

export default async function TrailersPage() {
  const movies = await prisma.movie.findMany({
    orderBy: { releaseYear: 'desc' }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Title */}
      <div className="border-b border-zinc-900 pb-5">
        <span className="text-red-500 text-xs uppercase font-bold tracking-widest text-glow-red">Videoteka</span>
        <h1 className="text-3xl sm:text-5xl font-black text-white uppercase mt-1">
          RASMIY TREYLERLAR
        </h1>
        <p className="text-zinc-500 text-sm mt-2">
          Yangi va klassik Marvel filmlarining yuqori sifatli treylerlarini tomosha qiling va film tanlashda adashmang.
        </p>
      </div>

      <TrailersView initialMovies={movies} />
    </div>
  );
}
