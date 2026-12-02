'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Ticket } from 'lucide-react';

export default function HeroCarousel({ banners }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      handleNext();
    }, 5000);
    return () => clearInterval(interval);
  }, [currentIndex, banners.length]);

  if (!banners || banners.length === 0) {
    return (
      <div className="h-[60vh] sm:h-[80vh] w-full bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <span className="marvel-logo text-3xl px-4 py-1">MARVEL</span>
          <p className="text-zinc-500 mt-4">Kino olamiga xush kelibsiz...</p>
        </div>
      </div>
    );
  }

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="relative h-[65vh] sm:h-[85vh] w-full overflow-hidden group">
      {/* Slides */}
      {banners.map((banner, index) => (
        <div
          key={banner.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          {/* Backdrop Image */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${banner.imageUrl})` }}
          >
            {/* Overlay Gradients */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/20 to-transparent" />
          </div>

          {/* Slide Content */}
          <div className="absolute inset-0 flex items-end pb-12 sm:pb-24 z-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
              <div className="max-w-2xl space-y-4">
                <span className="inline-block bg-red-600 text-white text-xs font-bold px-2.5 py-1 uppercase tracking-widest rounded-sm shadow-neon-red">
                  Eksklyuziv
                </span>
                <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white font-sans text-glow-red uppercase leading-tight">
                  {banner.title}
                </h1>
                <p className="text-base sm:text-lg text-zinc-300 font-medium">
                  {banner.subtitle}
                </p>
                <div className="pt-4 flex flex-wrap gap-4">
                  <Link
                    href={banner.link}
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-3 rounded-md transition-all duration-300 shadow-neon-red hover:scale-105 cursor-pointer"
                  >
                    <Ticket className="w-5 h-5" />
                    Chipta olish
                  </Link>
                  <Link
                    href="/movies"
                    className="bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 font-semibold px-6 py-3 rounded-md transition-all duration-300 backdrop-blur-sm cursor-pointer"
                  >
                    Barcha filmlar
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Navigation Arrows */}
      {banners.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-black/40 hover:bg-red-600 text-white p-2.5 rounded-full border border-zinc-800 transition-all duration-300 opacity-0 group-hover:opacity-100 cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-black/40 hover:bg-red-600 text-white p-2.5 rounded-full border border-zinc-800 transition-all duration-300 opacity-0 group-hover:opacity-100 cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Dot Indicators */}
      {banners.length > 1 && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex gap-2.5">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                index === currentIndex ? 'bg-red-600 w-8 shadow-neon-red' : 'bg-zinc-600 hover:bg-zinc-400'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
