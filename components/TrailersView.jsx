'use client';

import React, { useState } from 'react';
import { Play, Star, Clock, Calendar } from 'lucide-react';

export default function TrailersView({ initialMovies }) {
  const [selectedMovie, setSelectedMovie] = useState(initialMovies[0] || null);

  if (!selectedMovie) {
    return (
      <div className="py-20 text-center text-zinc-500">
        Treylerlar yuklanmadi.
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Active Cinematic Video Player */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden p-6 sm:p-8">
        {/* Main Video Frame */}
        <div className="lg:col-span-2 aspect-video w-full rounded-xl overflow-hidden border border-zinc-900 bg-black">
          <iframe
            src={selectedMovie.trailerUrl}
            title={`${selectedMovie.title} Trailer`}
            className="w-full h-full"
            allowFullScreen
          />
        </div>

        {/* Selected Movie Info Card */}
        <div className="lg:col-span-1 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1 bg-red-600 text-white text-[10px] font-extrabold px-2.5 py-0.5 uppercase tracking-widest rounded-sm">
              HOZIR IJRODA
            </span>
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-white text-glow-red uppercase leading-tight">
                {selectedMovie.title}
              </h2>
              <p className="text-zinc-500 text-xs italic tracking-wide mt-1">{selectedMovie.titleEn}</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3 text-xs pt-2">
              <span className="flex items-center gap-1.5 text-amber-500 font-bold bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded">
                <Star className="w-3.5 h-3.5 fill-amber-500" />
                {selectedMovie.rating}
              </span>
              <span className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 px-2.5 py-1 rounded text-zinc-300">
                <Clock className="w-3.5 h-3.5 text-red-500" />
                {selectedMovie.duration} min
              </span>
              <span className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 px-2.5 py-1 rounded text-zinc-300">
                <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                {selectedMovie.releaseYear}
              </span>
            </div>

            <p className="text-zinc-400 text-sm leading-relaxed pt-2 line-clamp-6">
              {selectedMovie.description}
            </p>
          </div>

          <div className="pt-4 border-t border-zinc-900 flex justify-between items-center text-xs">
            <span className="text-zinc-500 font-semibold">Janr: <span className="text-zinc-300">{selectedMovie.genre}</span></span>
          </div>
        </div>
      </div>

      {/* Grid of Other Movies */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white uppercase tracking-wider border-b border-zinc-900 pb-2">
          Barcha Marvel Treylerlari ({initialMovies.length})
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {initialMovies.map((movie) => {
            const isPlaying = selectedMovie.id === movie.id;
            return (
              <button
                key={movie.id}
                onClick={() => {
                  setSelectedMovie(movie);
                  window.scrollTo({ top: 120, behavior: 'smooth' });
                }}
                className={`group relative rounded-xl overflow-hidden border transition-all text-left flex flex-col h-full cursor-pointer bg-zinc-950 ${
                  isPlaying 
                    ? 'border-red-600 shadow-neon-red/10 bg-zinc-900' 
                    : 'border-zinc-900 hover:border-zinc-800'
                }`}
              >
                <div className="relative aspect-video w-full overflow-hidden bg-black">
                  <img
                    src={movie.bannerUrl}
                    alt={movie.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-70 group-hover:opacity-100 transition-opacity">
                    <div className="p-2 bg-red-600 text-white rounded-full shadow-lg">
                      <Play className="w-4 h-4 fill-white text-white" />
                    </div>
                  </div>
                </div>

                <div className="p-3 flex-grow flex flex-col justify-between">
                  <h4 className={`text-xs font-bold line-clamp-2 leading-snug ${isPlaying ? 'text-red-500' : 'text-zinc-200 group-hover:text-white'}`}>
                    {movie.title}
                  </h4>
                  <div className="flex justify-between items-center text-[10px] text-zinc-500 pt-2 border-t border-zinc-900 mt-2">
                    <span>{movie.duration} min</span>
                    <span>{movie.releaseYear}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
