'use client';

import React, { useState } from 'react';
import { useToast } from '@/components/Toast';
import { Mail, Phone, MapPin, Send, MessageSquare } from 'lucide-react';

export default function ContactPage() {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      showToast("Iltimos, majburiy maydonlarni to'ldiring.", "error");
      return;
    }

    setLoading(true);

    // Simulate API request
    setTimeout(() => {
      setLoading(false);
      showToast("Xabaringiz muvaffaqiyatli yuborildi! Tez orada siz bilan bog'lanamiz.", "success");
      setFormData({
        name: '',
        email: '',
        phone: '',
        message: ''
      });
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Title */}
      <div className="border-b border-zinc-900 pb-5">
        <span className="text-red-500 text-xs uppercase font-bold tracking-widest text-glow-red">Biz bilan aloqa</span>
        <h1 className="text-3xl sm:text-5xl font-black text-white uppercase mt-1">
          BOG'LANISH VA MANZIL
        </h1>
        <p className="text-zinc-500 text-sm mt-2">
          Savollaringiz bormi? Takliflaringizni yozib qoldiring yoki to'g'ridan-to'g'ri biz bilan bog'laning.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Info Cards */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#050505] border border-zinc-900 rounded-2xl p-6 space-y-6">
            <h2 className="text-lg font-bold text-white uppercase tracking-wider border-b border-zinc-900 pb-3">
              Ma'lumotlar
            </h2>
            
            <div className="space-y-4">
              <div className="flex gap-4 items-start">
                <div className="p-3 bg-red-600/10 rounded-lg text-red-500 border border-red-500/20 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-zinc-300 font-bold text-sm">Manzil</h4>
                  <p className="text-zinc-500 text-xs mt-1 leading-relaxed">
                    Toshkent sh., Yunusobod t., Amir Temur ko'chasi, 108-uy<br />
                    (Mo'ljal: Minor metro bekati, Minor masjidi ro'parasi)
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="p-3 bg-amber-500/10 rounded-lg text-amber-500 border border-amber-500/20 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-zinc-300 font-bold text-sm">Telefon</h4>
                  <p className="text-zinc-500 text-xs mt-1">
                    <a href="tel:+998991234567" className="hover:text-zinc-300 transition-colors">+998 (99) 123-45-67</a><br />
                    <a href="tel:+998712345678" className="hover:text-zinc-300 transition-colors">+998 (71) 234-56-78</a>
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="p-3 bg-red-600/10 rounded-lg text-red-500 border border-red-500/20 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-zinc-300 font-bold text-sm">Email</h4>
                  <p className="text-zinc-500 text-xs mt-1">
                    <a href="mailto:info@marvelcinema.uz" className="hover:text-zinc-300 transition-colors">info@marvelcinema.uz</a><br />
                    <a href="mailto:support@marvelcinema.uz" className="hover:text-zinc-300 transition-colors">support@marvelcinema.uz</a>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Social media card */}
          <div className="bg-[#050505] border border-zinc-900 rounded-2xl p-6 text-center space-y-3">
            <h4 className="text-zinc-300 font-bold text-sm">Ijtimoiy tarmoqlarimiz</h4>
            <p className="text-zinc-500 text-xs leading-relaxed">Bizni kuzatib boring va aksiyalardan birinchilardan bo'lib xabardor bo'ling!</p>
            <div className="flex justify-center gap-3 pt-2">
              <a href="#" className="px-4 py-2 bg-zinc-950 border border-zinc-800 hover:border-red-600 hover:text-red-500 text-zinc-400 rounded-md text-xs font-bold transition-all">
                Telegram
              </a>
              <a href="#" className="px-4 py-2 bg-zinc-950 border border-zinc-800 hover:border-pink-600 hover:text-pink-500 text-zinc-400 rounded-md text-xs font-bold transition-all">
                Instagram
              </a>
              <a href="#" className="px-4 py-2 bg-zinc-950 border border-zinc-800 hover:border-red-600 hover:text-red-500 text-zinc-400 rounded-md text-xs font-bold transition-all">
                YouTube
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2 bg-[#050505] border border-zinc-900 rounded-2xl p-6 sm:p-8 space-y-6">
          <h2 className="text-lg font-bold text-white uppercase tracking-wider border-b border-zinc-900 pb-3 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-red-500" /> Xabar Qoldirish
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-400 uppercase">To'liq ismingiz <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ism Familiya"
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all placeholder:text-zinc-600"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-400 uppercase">Email manzilingiz <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="misol@mail.com"
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all placeholder:text-zinc-600"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase">Telefon raqamingiz</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+998 (__) ___-__-__"
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all placeholder:text-zinc-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase">Xabaringiz <span className="text-red-500">*</span></label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={5}
                placeholder="Savol yoki taklifingizni bu yerga yozing..."
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all placeholder:text-zinc-600 resize-none"
                required
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-zinc-800 text-white font-bold px-8 py-3 rounded-lg shadow-neon-red hover:scale-102 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {loading ? 'Yuborilmoqda...' : 'Xabarni yuborish'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Embedded OpenStreetMap / Google Maps Iframe */}
      <div className="space-y-3">
        <h3 className="text-lg font-bold text-white uppercase tracking-wider border-b border-zinc-900 pb-2">
          Xaritada joylashuvimiz
        </h3>
        <div className="w-full h-96 rounded-2xl overflow-hidden border border-zinc-900 shadow-neon-red/5 bg-zinc-950">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2995.8450198083893!2d69.2789643!3d41.333917899999995!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x38ae8b532d56a2bb%3A0x67db244c017d23d8!2sMinor%20metro%20station!5e0!3m2!1sen!2suz!4v1700000000000!5m2!1sen!2suz"
            className="w-full h-full border-0 filter grayscale invert contrast-110"
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
