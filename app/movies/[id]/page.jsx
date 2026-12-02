import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { Star, Clock, Calendar, Film, ArrowLeft, Ticket, Video } from 'lucide-react';

export const revalidate = 10;

export default async function MovieDetailPage({ params }) {
  const { id } = await params;

  // Fetch movie and its showtimes
  const movie = await prisma.movie.findUnique({
    where: { id },
    include: {
      showtimes: {
        orderBy: [
          { date: 'asc' },
          { time: 'asc' }
        ]
      }
    }
  });

  if (!movie) {
    notFound();
  }

  // Group showtimes by date
  const showtimesByDate = {};
  movie.showtimes.forEach(st => {
    if (!showtimesByDate[st.date]) {
      showtimesByDate[st.date] = [];
    }
    showtimesByDate[st.date].push(st);
  });

  const getDayName = (dateStr) => {
    const dateObj = new Date(dateStr);
    const dayNames = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
    const monthNames = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentyabr", "Oktyabr", "Noyabr", "Dekabr"];
    
    const dayName = dayNames[dateObj.getDay()];
    const dayNum = dateObj.getDate();
    const monthName = monthNames[dateObj.getMonth()];

    // check if it is today or tomorrow
    const today = new Date().toISOString().split('T')[0];
    const tomorrowObj = new Date();
    tomorrowObj.setDate(tomorrowObj.getDate() + 1);
    const tomorrow = tomorrowObj.toISOString().split('T')[0];

    if (dateStr === today) {
      return `Bugun, ${dayNum}-${monthName}`;
    } else if (dateStr === tomorrow) {
      return `Ertaga, ${dayNum}-${monthName}`;
    }

    return `${dayName}, ${dayNum}-${monthName}`;
  };

  return (
    <div className="pb-20 space-y-12">
      {/* Hero Header Banner */}
      <div className="relative h-[40vh] sm:h-[55vh] w-full overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${movie.bannerUrl})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/30 to-transparent" />
        </div>

        {/* Back navigation */}
        <div className="absolute top-6 left-4 sm:left-8 z-20">
          <Link
            href="/movies"
            className="flex items-center gap-1.5 bg-black/60 hover:bg-red-600 text-zinc-100 px-4 py-2 rounded-full border border-zinc-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Katalog
          </Link>
        </div>

        {/* Floating title on Hero */}
        <div className="absolute bottom-6 sm:bottom-10 left-4 sm:left-12 z-10 max-w-4xl">
          <div className="flex items-center gap-3">
            <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 uppercase tracking-wider rounded">
              IMAX 3D
            </span>
            <span className="bg-zinc-900 border border-zinc-700 text-[10px] font-semibold px-2 py-0.5 rounded text-zinc-300">
              {movie.releaseYear}-yil
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white text-glow-red uppercase mt-2">
            {movie.title}
          </h1>
          <p className="text-zinc-400 text-xs sm:text-sm font-medium tracking-wide mt-1 italic">
            {movie.titleEn}
          </p>
        </div>
      </div>

      {/* Main content grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Poster and Details */}
        <div className="lg:col-span-1 space-y-6">
          <div className="relative aspect-[2/3] w-full rounded-2xl overflow-hidden border border-zinc-900 shadow-neon-red/10">
            <img
              src={movie.posterUrl}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="bg-[#050505] border border-zinc-900 rounded-xl p-5 space-y-4 text-sm text-zinc-300">
            <div className="flex justify-between py-2 border-b border-zinc-900/60">
              <span className="text-zinc-500 font-medium">Reyting:</span>
              <span className="font-bold flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                {movie.rating} / 10
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-900/60">
              <span className="text-zinc-500 font-medium">Janr:</span>
              <span className="font-bold text-zinc-100 text-right">{movie.genre}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-900/60">
              <span className="text-zinc-500 font-medium">Davomiyligi:</span>
              <span className="font-bold flex items-center gap-1">
                <Clock className="w-4 h-4 text-red-500" />
                {movie.duration} daqiqa
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-zinc-500 font-medium">Tili:</span>
              <span className="font-bold text-zinc-100">O'zbekcha (Dublyaj)</span>
            </div>
          </div>
        </div>

        {/* Right Column: Description, Trailer & Showtimes */}
        <div className="lg:col-span-2 space-y-8">
          {/* Description */}
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-white border-b border-zinc-900 pb-2">
              Film Tavsifi
            </h2>
            <p className="text-zinc-300 text-sm leading-relaxed">
              {movie.description}
            </p>
          </div>

          {/* YouTube Trailer */}
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-white border-b border-zinc-900 pb-2 flex items-center gap-2">
              <Video className="w-5 h-5 text-red-500" /> Rasmiy Treyler
            </h2>
            <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-zinc-900">
              <iframe
                src={movie.trailerUrl}
                title={`${movie.title} Official Trailer`}
                className="absolute inset-0 w-full h-full"
                allowFullScreen
                loading="lazy"
              />
            </div>
          </div>

          {/* Showtimes / Seanslar */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white border-b border-zinc-900 pb-2 flex items-center gap-2">
              <Ticket className="w-5 h-5 text-amber-500" /> Seanslar Va Chiptalar
            </h2>

            {movie.isComingSoon ? (
              <div className="py-10 text-center bg-zinc-950 border border-zinc-900 rounded-xl">
                <Calendar className="w-10 h-10 text-amber-500 mx-auto mb-3" />
                <h3 className="text-zinc-300 font-bold text-base">Tez Kunda Ekranda!</h3>
                <p className="text-zinc-500 text-xs mt-1">Ushbu film yaqinda namoyish etiladi. Seanslar va chiptalar tez orada taqdim qilinadi.</p>
              </div>
            ) : Object.keys(showtimesByDate).length > 0 ? (
              <div className="space-y-6">
                {Object.entries(showtimesByDate).map(([date, timesList]) => (
                  <div key={date} className="bg-zinc-950/60 border border-zinc-900 rounded-xl p-4 sm:p-5">
                    <h3 className="text-amber-500 font-bold text-sm sm:text-base border-b border-zinc-900 pb-3 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {getDayName(date)}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-4">
                      {timesList.map(st => (
                        <div
                          key={st.id}
                          className="bg-[#050505] border border-zinc-900 rounded-lg p-3.5 hover:border-red-600/40 hover:shadow-red-950/10 transition-all flex flex-col justify-between"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-zinc-100 font-black text-lg tracking-wider">
                                {st.time}
                              </span>
                              <span className="block text-[10px] text-zinc-500 uppercase tracking-widest mt-0.5">
                                {st.hall}
                              </span>
                            </div>
                            <span className="text-amber-500 text-xs font-bold text-glow-gold">
                              {st.price.toLocaleString('uz-UZ')} UZS
                            </span>
                          </div>

                          <div className="pt-4 mt-1">
                            <Link
                              href={`/booking?showtimeId=${st.id}`}
                              className="w-full inline-flex items-center justify-center gap-1.5 bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded text-xs transition-all cursor-pointer"
                            >
                              <Ticket className="w-3.5 h-3.5" />
                              Band qilish
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center bg-zinc-950 border border-zinc-900 rounded-xl">
                <Film className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
                <h3 className="text-zinc-300 font-bold text-base">Ayni paytda seanslar mavjud emas</h3>
                <p className="text-zinc-500 text-xs mt-1">Keyinroq tekshirib ko'ring yoki boshqa filmlarni ko'rib chiqing.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
