'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mail, Phone, MapPin, Film, Compass, Send, Instagram, Youtube } from 'lucide-react';

export default function Footer() {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin') && pathname !== '/admin';

  // Do not show general footer inside Admin dashboard routes to save screen real estate
  if (isAdminRoute) {
    return (
      <footer className="bg-zinc-950 border-t border-zinc-900 py-6 text-center text-zinc-500 text-xs">
        <p>&copy; {new Date().getFullYear()} Marvel Cinema Admin. Barcha huquqlar himoyalangan.</p>
      </footer>
    );
  }

  return (
    <footer className="bg-[#050505] border-t border-zinc-900/80 pt-16 pb-8 text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <span className="marvel-logo text-2xl font-black px-3 py-0.5">MARVEL</span>
              <span className="text-zinc-100 font-bold tracking-wider text-lg">CINEMA</span>
            </Link>
            <p className="text-sm leading-relaxed text-zinc-500">
              O'zbekistondagi birinchi va yagona to'liq Marvel uslubidagi premium kinoteatr. Eng so'nggi va eng mashhur superqahramonlar dunyosiga sho'ng'ing!
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:bg-red-600 hover:text-white transition-colors duration-300">
                <Send className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:bg-pink-600 hover:text-white transition-colors duration-300">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:bg-red-700 hover:text-white transition-colors duration-300">
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-zinc-100 font-semibold text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
              <Compass className="w-4 h-4 text-red-500" /> Sahifalar
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-white hover:text-glow-red transition-all">
                  Bosh sahifa
                </Link>
              </li>
              <li>
                <Link href="/movies" className="hover:text-white hover:text-glow-red transition-all">
                  Filmlar katalogi
                </Link>
              </li>
              <li>
                <Link href="/trailers" className="hover:text-white hover:text-glow-red transition-all">
                  Treylerlar
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white hover:text-glow-red transition-all">
                  Aloqa va manzil
                </Link>
              </li>
            </ul>
          </div>

          {/* Opening Hours */}
          <div>
            <h3 className="text-zinc-100 font-semibold text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
              <Film className="w-4 h-4 text-amber-500" /> Ish Vaqti
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-500">
              <li>Dushanba - Juma: <span className="text-zinc-300">10:00 - 23:00</span></li>
              <li>Shanba - Yakshanba: <span className="text-zinc-300">09:00 - 00:00</span></li>
              <li className="pt-2 text-xs border-t border-zinc-900/60 mt-2 text-amber-500/80">
                * Bayram kunlari seanslarimiz tuni bilan davom etadi!
              </li>
            </ul>
          </div>

          {/* Contact info */}
          <div>
            <h3 className="text-zinc-100 font-semibold text-sm uppercase tracking-wider mb-4">
              Kontaktlar
            </h3>
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <span className="text-zinc-500 leading-snug">
                  Toshkent sh., Yunusobod t., Amir Temur ko'chasi, 108-uy (Mo'ljal: Minor metro bekati)
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-red-500 shrink-0" />
                <a href="tel:+998991234567" className="hover:text-white transition-colors">+998 (99) 123-45-67</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-red-500 shrink-0" />
                <a href="mailto:info@marvelcinema.uz" className="hover:text-white transition-colors">info@marvelcinema.uz</a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-8 border-t border-zinc-900/60 text-center text-xs text-zinc-600 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>&copy; {new Date().getFullYear()} Marvel Cinema. Barcha huquqlar himoyalangan.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-zinc-400">Foydalanish shartlari</a>
            <a href="#" className="hover:text-zinc-400">Maxfiylik siyosati</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
