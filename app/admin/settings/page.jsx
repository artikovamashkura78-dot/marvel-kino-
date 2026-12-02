'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/components/Toast';
import { Settings, Save, Film, HelpCircle, Shield, Volume2 } from 'lucide-react';

export default function AdminSettingsPage() {
  const { showToast } = useToast();
  
  // Settings State
  const [settings, setSettings] = useState({
    cinemaName: 'Marvel Cinema',
    contactPhone: '+998 (99) 123-45-67',
    contactEmail: 'info@marvelcinema.uz',
    address: "Toshkent sh., Yunusobod t., Amir Temur ko'chasi, 108-uy",
    workingHoursWeekday: '10:00 - 23:00',
    workingHoursWeekend: '09:00 - 00:00',
    defaultImaxPrice: 85000,
    defaultRegularPrice: 50000,
    defaultVipPrice: 120000,
    allowCancellation: true,
    cancellationTimeLimit: 60,
    soundSystem: 'Dolby Atmos',
    projectionSystem: '4K Laser IMAX'
  });

  const [loading, setLoading] = useState(false);

  // Load settings from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('marvel_cinema_settings');
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (err) {
        console.error("Failed to parse settings", err);
      }
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      localStorage.setItem('marvel_cinema_settings', JSON.stringify(settings));
      setLoading(false);
      showToast("Sozlamalar muvaffaqiyatli saqlandi!", "success");
    }, 800);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-zinc-900 pb-5">
        <h1 className="text-2xl font-black text-white uppercase flex items-center gap-2">
          <Settings className="w-5 h-5 text-red-500" /> Tizim Sozlamalari
        </h1>
        <p className="text-zinc-500 text-xs mt-1">Kinoteatr sozlamalari va chiptalar narxlari konfiguratsiyasi</p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: General Configuration (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 sm:p-6 space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-3">
              <Film className="w-4 h-4 text-red-500" /> Umumiy Ma'lumotlar
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Kinoteatr nomi</label>
                <input
                  type="text"
                  name="cinemaName"
                  value={settings.cinemaName}
                  onChange={handleChange}
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-red-600"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Muloqot telefoni</label>
                <input
                  type="text"
                  name="contactPhone"
                  value={settings.contactPhone}
                  onChange={handleChange}
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Muloqot elektron pochtasi</label>
                <input
                  type="email"
                  name="contactEmail"
                  value={settings.contactEmail}
                  onChange={handleChange}
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-red-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Manzil</label>
                <input
                  type="text"
                  name="address"
                  value={settings.address}
                  onChange={handleChange}
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Hafta kunlari ish vaqti</label>
                <input
                  type="text"
                  name="workingHoursWeekday"
                  value={settings.workingHoursWeekday}
                  onChange={handleChange}
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-red-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Dam olish kunlari ish vaqti</label>
                <input
                  type="text"
                  name="workingHoursWeekend"
                  value={settings.workingHoursWeekend}
                  onChange={handleChange}
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-red-600"
                />
              </div>
            </div>
          </div>

          {/* Hall Base Pricing Configuration */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 sm:p-6 space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-3">
              <Volume2 className="w-4 h-4 text-amber-500" /> Zallar Boshlang'ich Narxlari (UZS)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">IMAX zali narxi</label>
                <input
                  type="number"
                  name="defaultImaxPrice"
                  value={settings.defaultImaxPrice}
                  onChange={handleChange}
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-red-600 font-bold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">VIP (Oltin) zal narxi</label>
                <input
                  type="number"
                  name="defaultVipPrice"
                  value={settings.defaultVipPrice}
                  onChange={handleChange}
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-red-600 font-bold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Oddiy zal narxi</label>
                <input
                  type="number"
                  name="defaultRegularPrice"
                  value={settings.defaultRegularPrice}
                  onChange={handleChange}
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-red-600 font-bold"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Policies & Actions (1/3 width) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-3">
              <Shield className="w-4 h-4 text-red-500" /> Xavfsizlik Va Bekor Qilish
            </h3>

            <div className="space-y-4">
              <label className="flex items-center gap-2.5 text-xs font-bold text-zinc-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="allowCancellation"
                  checked={settings.allowCancellation}
                  onChange={handleChange}
                  className="w-4.5 h-4.5 accent-red-600 shrink-0"
                />
                Mijozga bekor qilishga ruxsat berish
              </label>

              <div className="space-y-1.5 pt-2">
                <label className="text-[10px] font-bold text-zinc-500 uppercase">Bekor qilish limiti (daqiqa)</label>
                <input
                  type="number"
                  name="cancellationTimeLimit"
                  value={settings.cancellationTimeLimit}
                  onChange={handleChange}
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                  disabled={!settings.allowCancellation}
                />
                <p className="text-[9px] text-zinc-650 leading-relaxed mt-1">
                  * Seans boshlanishiga necha daqiqa qolgangacha chiptani bekor qilish yoki o'zgartirish mumkinligini belgilaydi.
                </p>
              </div>
            </div>
          </div>

          {/* Tech specs card */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 space-y-4 text-xs text-zinc-500 leading-relaxed">
            <h4 className="font-bold text-zinc-400 uppercase tracking-wide flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-amber-500" /> Tizim Haqida Ma'lumot
            </h4>
            <div className="space-y-2 border-t border-zinc-900 pt-3">
              <p>Proektor tizimi: <strong className="text-zinc-400">{settings.projectionSystem}</strong></p>
              <p>Ovoz tizimi: <strong className="text-zinc-400">{settings.soundSystem}</strong></p>
              <p>Next.js versiyasi: <strong className="text-zinc-400">16.2.10 (App Router)</strong></p>
              <p>Baza: <strong className="text-zinc-400">SQLite + Prisma ORM</strong></p>
            </div>
          </div>

          {/* Save Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-zinc-800 text-white font-bold py-3.5 rounded-lg text-xs uppercase tracking-wider transition-all shadow-neon-red cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {loading ? "Saqlanmoqda..." : "Sozlamalarni saqlash"}
          </button>
        </div>
      </form>
    </div>
  );
}
