import React from 'react';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import HeroCarousel from '@/components/HeroCarousel';
import MovieCard from '@/components/MovieCard';
import { Star, ShieldAlert, Award, Clapperboard, HelpCircle, MessageSquare } from 'lucide-react';

export const revalidate = 60; // Revalidate page cache every minute

export default async function HomePage() {
  // Fetch banners and movies from database
  const banners = await prisma.banner.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' }
  });

  const nowShowing = await prisma.movie.findMany({
    where: { isNowShowing: true },
    take: 8,
    orderBy: { releaseYear: 'desc' }
  });

  const popular = await prisma.movie.findMany({
    where: { isPopular: true },
    take: 8,
    orderBy: { rating: 'desc' }
  });

  const comingSoon = await prisma.movie.findMany({
    where: { isComingSoon: true },
    take: 8,
    orderBy: { releaseYear: 'desc' }
  });

  const reviews = [
    {
      id: 1,
      name: "Jasur Shukurov",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
      movie: "Dedpul va Suvsar",
      rating: 5,
      comment: "Dizayn va kinoteatr atmosferasi shunchaki daxshat! Film juda ajoyib chiqibdi. O'rindiqlar qulay va chipta bron qilish tizimi judayam tez va oson ishladi."
    },
    {
      id: 2,
      name: "Madina Aliyeva",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
      movie: "Qasoskorlar: Intiho",
      rating: 5,
      comment: "Katta IMAX zalida ko'rdim. Ovoz effektlari va neon yoritish tizimi kinoteatrga alohida chiroy berib turibdi. Endi faqat shu erga kelamiz!"
    },
    {
      id: 3,
      name: "Sardor Karimov",
      avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150",
      movie: "O'rgimchak-odam: Uyga yo'l yo'q",
      rating: 4.8,
      comment: "Chiptaning QR kodi telefonda juda tez skanerlandi. Seat Map orqali o'zimga yoqqan o'rindiqni band qildim. Xizmat ko'rsatish a'lo darajada."
    }
  ];

  const faqs = [
    {
      q: "Chiptalarni qanday bron qilish mumkin?",
      a: "Buning uchun saytdagi 'Filmlar' bo'limiga o'ting, o'zingizga yoqqan filmni tanlang, 'Bron qilish' tugmasini bosing. Keyin seans, zal va interaktiv xaritadan o'rindiqlarni tanlab, shaxsiy ma'lumotlaringizni kiriting. Bron muvaffaqiyatli yakunlangach, sizga maxsus kod va QR kodli elektron chipta beriladi."
    },
    {
      q: "Bron qilingan chiptani bekor qilish mumkinmi?",
      a: "Ha, albatta. Buning uchun seans boshlanishidan kamida 1 soat oldin bizning qo'llab-quvvatlash raqamimizga (+998 99 123-45-67) qo'ng'iroq qilib, chiptangizning 6 xonali bron kodini aytishingiz kerak."
    },
    {
      q: "Imtiyozlar yoki chegirmalar bormi?",
      a: "Ha! Har dushanba kunlari barcha seanslar uchun chiptalarga 30% lik chegirmalar mavjud. Chegirmali chiptalarni onlayn yoki kinoteatr kassasidan xarid qilishingiz mumkin."
    },
    {
      q: "Zallarda qanday texnologiyalar o'rnatilgan?",
      a: "Bizning kinoteatr zallari eng ilg'or Dolby Atmos ko'p kanalli audio tizimi hamda 4K lazerli IMAX proektorlari bilan jihozlangan. O'rindiqlarimiz ergonomik va tebranish effektiga ega."
    }
  ];

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Carousel */}
      <HeroCarousel banners={banners} />

      {/* Highlights Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex gap-4 items-center p-6 bg-zinc-950 border border-zinc-900 rounded-xl">
            <div className="p-3.5 bg-red-600/10 rounded-lg text-red-500 border border-red-500/20">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-zinc-100 font-bold text-base">Premium Sifat</h3>
              <p className="text-zinc-500 text-xs mt-1">4K lazerli proektorlar va Dolby Atmos</p>
            </div>
          </div>
          <div className="flex gap-4 items-center p-6 bg-zinc-950 border border-zinc-900 rounded-xl">
            <div className="p-3.5 bg-amber-500/10 rounded-lg text-amber-500 border border-amber-500/20">
              <Clapperboard className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-zinc-100 font-bold text-base">Cheksiz Filmlar</h3>
              <p className="text-zinc-500 text-xs mt-1">Eng so'nggi Marvel blokbasterlari</p>
            </div>
          </div>
          <div className="flex gap-4 items-center p-6 bg-zinc-950 border border-zinc-900 rounded-xl">
            <div className="p-3.5 bg-red-600/10 rounded-lg text-red-500 border border-red-500/20">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-zinc-100 font-bold text-base">Tezkor Bron</h3>
              <p className="text-zinc-500 text-xs mt-1">Xavfsiz va 3 soniyada tayyor bo'ladigan QR chiptalar</p>
            </div>
          </div>
        </div>
      </section>

      {/* Now Showing Section */}
      {nowShowing.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8 border-b border-zinc-900 pb-4">
            <div>
              <span className="text-red-500 text-xs uppercase font-bold tracking-widest text-glow-red">Hozir ekranda</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-sans mt-1">
                HOZIR NAMOYISHDA
              </h2>
            </div>
            <Link href="/movies?filter=nowShowing" className="text-zinc-400 hover:text-red-500 text-xs font-semibold uppercase tracking-wider transition-colors">
              Barchasi &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {nowShowing.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        </section>
      )}

      {/* Popular Movies Section */}
      {popular.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8 border-b border-zinc-900 pb-4">
            <div>
              <span className="text-amber-500 text-xs uppercase font-bold tracking-widest text-glow-gold">Eng yuqori reyting</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-sans mt-1">
                MASSHUR FILMLAR
              </h2>
            </div>
            <Link href="/movies?filter=popular" className="text-zinc-400 hover:text-amber-500 text-xs font-semibold uppercase tracking-wider transition-colors">
              Barchasi &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {popular.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        </section>
      )}

      {/* Action Promotion Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl overflow-hidden bg-cover bg-center border border-zinc-800" style={{ backgroundImage: `url('https://image.tmdb.org/t/p/original/mDF4Q3P9tZ24fv6tExJ615ufb6z.jpg')` }}>
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />
          <div className="relative z-10 p-8 sm:p-16 max-w-xl space-y-4">
            <span className="inline-block bg-amber-500 text-black text-xs font-bold px-2 py-0.5 uppercase tracking-widest rounded-sm">
              Chegirma Aksiya
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-white text-glow-gold uppercase leading-tight">
              Dushanba - Chegirma Kuni!
            </h2>
            <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
              Barcha Marvel filmlari uchun chiptalarni 30% lik chegirma bilan sotib oling. Haftani sevimli qahramonlaringiz bilan boshlang!
            </p>
            <div className="pt-2">
              <Link href="/movies" className="inline-block bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded shadow-neon-red hover:scale-105 transition-all">
                Hozir bron qilish
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Coming Soon Section */}
      {comingSoon.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8 border-b border-zinc-900 pb-4">
            <div>
              <span className="text-zinc-400 text-xs uppercase font-bold tracking-widest">Kutilayotgan premyeralar</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-sans mt-1">
                TEZ ORADA EKRANLARDA
              </h2>
            </div>
            <Link href="/movies?filter=comingSoon" className="text-zinc-400 hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors">
              Barchasi &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {comingSoon.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        </section>
      )}

      {/* Customer Reviews Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="text-red-500 text-xs uppercase font-bold tracking-widest text-glow-red flex justify-center gap-1.5 items-center">
            <MessageSquare className="w-3.5 h-3.5" /> Foydalanuvchilar fikri
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase mt-1">
            TOMOSHABINLARIMIZ NIMA DEYISHADI?
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-zinc-950 border border-zinc-900 rounded-xl p-6 hover:border-zinc-800 transition-colors duration-300 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-4 h-4 ${
                        idx < Math.floor(rev.rating)
                          ? 'text-amber-500 fill-amber-500'
                          : 'text-zinc-800'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-zinc-300 text-sm leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>

              <div className="flex items-center gap-3.5 pt-6 border-t border-zinc-900 mt-6">
                <img
                  src={rev.avatar}
                  alt={rev.name}
                  className="w-10 h-10 rounded-full object-cover border border-zinc-800"
                />
                <div>
                  <h4 className="text-zinc-200 font-bold text-sm">{rev.name}</h4>
                  <p className="text-zinc-500 text-xs font-medium">Film: <span className="text-zinc-400">{rev.movie}</span></p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-amber-500 text-xs uppercase font-bold tracking-widest text-glow-gold flex justify-center gap-1.5 items-center">
            <HelpCircle className="w-4 h-4" /> FAQ
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase mt-1">
            KO'P SO'RALADIGAN SAVOLLAR
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <details
              key={idx}
              className="group bg-zinc-950 border border-zinc-900 rounded-xl p-5 [&_summary::-webkit-details-marker]:hidden cursor-pointer hover:border-zinc-800 transition-colors"
            >
              <summary className="flex items-center justify-between gap-1.5 focus:outline-none">
                <h3 className="text-zinc-200 font-bold text-sm sm:text-base group-open:text-red-500 transition-colors">
                  {faq.q}
                </h3>
                <span className="relative w-5 h-5 shrink-0">
                  <span className="absolute inset-0 bg-zinc-800 group-open:bg-red-600 rounded-full transition-colors" />
                  <span className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold transition-transform group-open:rotate-180">
                    &darr;
                  </span>
                </span>
              </summary>
              <p className="mt-4 text-zinc-400 text-sm leading-relaxed border-t border-zinc-900/60 pt-4">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
