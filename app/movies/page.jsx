import React from 'react';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import MovieCard from '@/components/MovieCard';
import { Search, Film, Calendar, Star, Compass } from 'lucide-react';

export const revalidate = 10; // short validation for active catalog edits

export default async function MoviesPage({ searchParams }) {
  const params = await searchParams;
  const filter = params.filter || 'all'; // all, nowShowing, comingSoon, popular
  const query = params.query || '';
  const selectedGenre = params.genre || 'all';

  // Construct Prisma query
  let whereClause = {};

  if (filter === 'nowShowing') {
    whereClause.isNowShowing = true;
  } else if (filter === 'comingSoon') {
    whereClause.isComingSoon = true;
  } else if (filter === 'popular') {
    whereClause.isPopular = true;
  }

  if (query) {
    whereClause.OR = [
      { title: { contains: query } },
      { titleEn: { contains: query } },
      { description: { contains: query } }
    ];
  }

  if (selectedGenre !== 'all') {
    whereClause.genre = { contains: selectedGenre };
  }

  const movies = await prisma.movie.findMany({
    where: whereClause,
    orderBy: { releaseYear: 'desc' }
  });

  // Extract all unique genres for filter mapping
  const allMovies = await prisma.movie.findMany({ select: { genre: true } });
  const uniqueGenres = new Set();
  allMovies.forEach(m => {
    if (m.genre) {
      m.genre.split(',').forEach(g => uniqueGenres.add(g.trim()));
    }
  });

  const genresList = Array.from(uniqueGenres);

  const filters = [
    { label: 'Barcha filmlar', value: 'all', icon: Compass },
    { label: 'Hozir namoyishda', value: 'nowShowing', icon: Film },
    { label: 'Tez orada', value: 'comingSoon', icon: Calendar },
    { label: 'Eng ko\'p ko\'rilgan', value: 'popular', icon: Star }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Title */}
      <div className="border-b border-zinc-900 pb-5">
        <span className="text-red-500 text-xs uppercase font-bold tracking-widest text-glow-red">Marvel katalogi</span>
        <h1 className="text-3xl sm:text-5xl font-black text-white uppercase mt-1">
          FILMLAR VA PREMYERALAR
        </h1>
        <p className="text-zinc-500 text-sm mt-2">
          Sevimli Marvel filmlaringizni toping, seanslar ro'yxatini ko'ring va bir necha soniyada chipta bron qiling.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#050505] border border-zinc-900 rounded-xl p-5 gap-6 flex flex-col md:flex-row md:items-center justify-between">
        {/* Search form */}
        <form method="GET" action="/movies" className="relative flex-grow max-w-md w-full">
          <input
            type="text"
            name="query"
            defaultValue={query}
            placeholder="Film nomi yoki tavsif bo'yicha qidiruv..."
            className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all placeholder:text-zinc-600"
          />
          <Search className="w-5 h-5 text-zinc-600 absolute left-4 top-1/2 -translate-y-1/2" />
          {filter !== 'all' && <input type="hidden" name="filter" value={filter} />}
          {selectedGenre !== 'all' && <input type="hidden" name="genre" value={selectedGenre} />}
        </form>

        {/* Genre Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-zinc-500 uppercase shrink-0">Janrlar:</span>
          <div className="flex flex-wrap gap-1.5 max-h-16 overflow-y-auto">
            <Link
              href={{
                pathname: '/movies',
                query: {
                  ...(query && { query }),
                  ...(filter !== 'all' && { filter }),
                  genre: 'all'
                }
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
                selectedGenre === 'all'
                  ? 'bg-amber-500 border-amber-500 text-black shadow-neon-gold'
                  : 'bg-zinc-950 border-zinc-900 text-zinc-400 hover:text-white'
              }`}
            >
              Barchasi
            </Link>
            {genresList.map(g => (
              <Link
                key={g}
                href={{
                  pathname: '/movies',
                  query: {
                    ...(query && { query }),
                    ...(filter !== 'all' && { filter }),
                    genre: g
                  }
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
                  selectedGenre === g
                    ? 'bg-amber-500 border-amber-500 text-black shadow-neon-gold'
                    : 'bg-zinc-950 border-zinc-900 text-zinc-400 hover:text-white'
                }`}
              >
                {g}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs list (Hozir, Tez orada, Mashhur) */}
      <div className="flex border-b border-zinc-900 overflow-x-auto pb-px">
        {filters.map(f => {
          const Icon = f.icon;
          const active = filter === f.value;
          return (
            <Link
              key={f.value}
              href={{
                pathname: '/movies',
                query: {
                  ...(query && { query }),
                  ...(selectedGenre !== 'all' && { genre: selectedGenre }),
                  filter: f.value
                }
              }}
              className={`flex items-center gap-2 px-6 py-4 border-b-2 font-bold text-sm transition-all whitespace-nowrap ${
                active
                  ? 'border-red-600 text-red-500 text-glow-red'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {f.label}
            </Link>
          );
        })}
      </div>

      {/* Movie Grid */}
      {movies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center border border-zinc-900 rounded-xl bg-zinc-950/40">
          <Film className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
          <h3 className="text-zinc-300 font-bold text-lg">Hech qanday film topilmadi</h3>
          <p className="text-zinc-500 text-sm mt-1">Kiritilgan qidiruv mezonlariga mos keladigan Marvel filmi topilmadi.</p>
          <Link
            href="/movies"
            className="inline-block mt-4 text-xs font-bold text-red-500 border border-red-500/25 hover:border-red-500 hover:bg-red-600 hover:text-white px-4 py-2 rounded transition-all"
          >
            Filtrlarni tozalash
          </Link>
        </div>
      )}
    </div>
  );
}
