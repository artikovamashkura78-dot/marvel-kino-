'use client';

import React from 'react';
import Link from 'next/link';
import { Star, Clock, Ticket } from 'lucide-react';

export default function MovieCard({ movie }) {
  return (
    <div className="group relative bg-[#0a0a0a] border border-zinc-900 rounded-xl overflow-hidden hover:border-red-600/50 transition-all duration-500 shadow-lg hover:shadow-red-950/20 hover:-translate-y-1.5 flex flex-col h-full">
      {/* Poster Image Container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-950">
        <img
          src={movie.posterUrl}
          alt={movie.title}
          className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700 ease-out"
          loading="lazy"
        />

        {/* Rating and Badges Overlays */}
        <div className="absolute top-3 left-3 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-md border border-zinc-800 flex items-center gap-1.5 z-10">
          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          <span className="text-xs font-bold text-zinc-100">{movie.rating}</span>
        </div>

        {movie.isPopular && (
          <div className="absolute top-3 right-3 bg-red-600 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider text-white shadow-neon-red z-10">
            Mashhur
          </div>
        )}

        {/* Hover Quick View Overlay */}
        <div className="absolute inset-0 bg-black/85 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-5 z-20">
          <div className="space-y-2">
            <h4 className="text-zinc-100 font-bold text-base line-clamp-1">{movie.title}</h4>
            <p className="text-zinc-500 text-xs italic">{movie.titleEn}</p>
            <p className="text-zinc-300 text-xs line-clamp-4 leading-relaxed pt-2">
              {movie.description}
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-4 text-xs text-zinc-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-red-500" />
                {movie.duration} daqiqa
              </span>
              <span className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-300">
                {movie.releaseYear}-yil
              </span>
            </div>

            <div className="flex gap-2">
              <Link
                href={`/movies/${movie.id}`}
                className="flex-grow flex items-center justify-center gap-1.5 bg-red-600 hover:bg-red-700 text-white py-2 rounded text-xs font-bold transition-all duration-300 hover:shadow-neon-red cursor-pointer"
              >
                <Ticket className="w-3.5 h-3.5" />
                Bron qilish
              </Link>
              <Link
                href={`/movies/${movie.id}`}
                className="bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-100 px-3 py-2 rounded text-xs font-semibold transition-all duration-300 cursor-pointer"
              >
                Batafsil
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Info Body */}
      <div className="p-4 flex-grow flex flex-col justify-between">
        <div>
          <h3 className="text-zinc-100 font-bold text-sm sm:text-base group-hover:text-red-500 transition-colors line-clamp-1">
            {movie.title}
          </h3>
          <p className="text-zinc-500 text-[11px] font-medium tracking-wide pt-0.5 line-clamp-1">
            {movie.genre}
          </p>
        </div>
        
        {/* Release info below */}
        <div className="flex items-center justify-between pt-3 border-t border-zinc-900/60 mt-3 text-xs text-zinc-400">
          <span>{movie.duration} min</span>
          <span className="text-zinc-600 font-semibold">{movie.releaseYear}</span>
        </div>
      </div>
    </div>
  );
}
