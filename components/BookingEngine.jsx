'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Ticket, User, Phone, CheckCircle, AlertCircle, Printer, Calendar, Clock, Film, MapPin } from 'lucide-react';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';
import { useToast } from './Toast';

export default function BookingEngine({ initialShowtime, bookedSeats, allShowtimes }) {
  const { showToast } = useToast();
  const router = useRouter();

  // Booking states
  const [selectedShowtime, setSelectedShowtime] = useState(initialShowtime);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [formData, setFormData] = useState({ firstName: '', lastName: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [successBooking, setSuccessBooking] = useState(null);
  const [qrUrl, setQrUrl] = useState('');
  const [localBookedSeats, setLocalBookedSeats] = useState(bookedSeats || []);

  // Dropdown states if no showtime was pre-selected
  const [selectedMovieId, setSelectedMovieId] = useState('');
  const [selectedDate, setSelectedDate] = useState('');

  // Update local booked seats if selected showtime changes
  useEffect(() => {
    if (!selectedShowtime) return;

    const fetchBookedSeats = async () => {
      try {
        const res = await fetch(`/api/showtimes/${selectedShowtime.id}`);
        if (res.ok) {
          const data = await res.json();
          // Extract seats from bookings
          const seats = [];
          if (data.bookings) {
            data.bookings.forEach(b => {
              if (b.status === "CONFIRMED" && b.seats) {
                b.seats.forEach(s => seats.push(s));
              }
            });
          }
          setLocalBookedSeats(seats);
        }
      } catch (err) {
        console.error("Failed to load showtime seats", err);
      }
    };

    fetchBookedSeats();
    setSelectedSeats([]);
  }, [selectedShowtime]);

  // Generate QR Code when booking succeeds
  useEffect(() => {
    if (successBooking) {
      QRCode.toDataURL(successBooking.bookingCode, {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      })
        .then(url => setQrUrl(url))
        .catch(err => console.error("Error generating QR code", err));
      
      // Fire confetti
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#e50914', '#fbbf24', '#ffffff', '#000000']
      });
    }
  }, [successBooking]);

  const handleSeatClick = (row, number) => {
    const isBooked = localBookedSeats.some(s => s.row === row && s.number === number);
    if (isBooked) return;

    const index = selectedSeats.findIndex(s => s.row === row && s.number === number);
    if (index > -1) {
      setSelectedSeats(prev => prev.filter((_, i) => i !== index));
    } else {
      if (selectedSeats.length >= 8) {
        showToast("Bir martada ko'pi bilan 8 ta chipta band qilish mumkin.", "error");
        return;
      }
      setSelectedSeats(prev => [...prev, { row, number }]);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!selectedShowtime) {
      showToast("Iltimos, avval seansni tanlang.", "error");
      return;
    }
    if (selectedSeats.length === 0) {
      showToast("Iltimos, kamida bitta o'rindiq tanlang.", "error");
      return;
    }
    if (!formData.firstName || !formData.lastName || !formData.phone) {
      showToast("Iltimos, barcha shaxsiy ma'lumotlarni to'ldiring.", "error");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          showtimeId: selectedShowtime.id,
          seats: selectedSeats
        })
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Bron qilishda xatolik yuz berdi.", "error");
      } else {
        showToast("Muvaffaqiyatli band qilindi!", "success");
        setSuccessBooking(data);
      }
    } catch (err) {
      console.error(err);
      showToast("Tarmoq xatoligi yuz berdi. Iltimos, qayta urinib ko'ring.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Unique list of movies from all showtimes
  const moviesMap = {};
  allShowtimes.forEach(st => {
    if (st.movie) moviesMap[st.movie.id] = st.movie;
  });
  const moviesList = Object.values(moviesMap);

  // Filter dates for selected movie
  const filteredDates = allShowtimes
    .filter(st => st.movieId === selectedMovieId)
    .map(st => st.date)
    .filter((value, index, self) => self.indexOf(value) === index)
    .sort();

  // Filter showtimes for selected movie and date
  const filteredShowtimes = allShowtimes.filter(
    st => st.movieId === selectedMovieId && st.date === selectedDate
  );

  const getDayLabel = (dateStr) => {
    if (!dateStr) return '';
    const dateObj = new Date(dateStr);
    const dayNames = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
    const monthNames = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentyabr", "Oktyabr", "Noyabr", "Dekabr"];
    return `${dayNames[dateObj.getDay()]}, ${dateObj.getDate()}-${monthNames[dateObj.getMonth()]}`;
  };

  // Seat Map Configuration (8 rows, 10 columns)
  const rows = [1, 2, 3, 4, 5, 6, 7, 8];
  const columns = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  // PRINT TICKET FUNCTION
  const handlePrint = () => {
    window.print();
  };

  // RENDER 1: SUCCESS CONFIRMATION VIEW
  if (successBooking) {
    const st = successBooking.showtime;
    const mv = st.movie;
    
    return (
      <div className="max-w-2xl mx-auto bg-zinc-950 border border-zinc-900 rounded-2xl p-6 sm:p-8 space-y-8 shadow-2xl print:border-0 print:shadow-none print:p-0 print:bg-white print:text-black">
        {/* Success Header */}
        <div className="text-center space-y-2 border-b border-zinc-900 pb-5 print:border-zinc-300">
          <CheckCircle className="w-16 h-16 text-emerald-400 mx-auto print:text-emerald-600" />
          <h2 className="text-2xl sm:text-3xl font-black text-white uppercase print:text-black">
            Muvaffaqiyatli Bron Qilindi!
          </h2>
          <p className="text-zinc-500 text-xs print:text-zinc-700">Elektron chiptangiz tayyor. Kassada ushbu QR-kod yoki bron kodini taqdim qiling.</p>
        </div>

        {/* Cinematic Ticket Frame */}
        <div className="relative border border-dashed border-zinc-800 rounded-xl p-5 sm:p-6 bg-black grid grid-cols-1 md:grid-cols-3 gap-6 items-center print:bg-white print:border-zinc-300">
          {/* Left / Info details */}
          <div className="md:col-span-2 space-y-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-red-500 print:text-red-600 tracking-wider">Kino Chipta</span>
              <h3 className="text-xl sm:text-2xl font-black text-white print:text-black uppercase leading-tight mt-0.5">
                {mv.title}
              </h3>
              <p className="text-zinc-500 text-xs italic print:text-zinc-700">{mv.titleEn}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <span className="text-zinc-500 font-bold block uppercase text-[10px]">Sana va Vaqt</span>
                <span className="text-zinc-100 font-bold print:text-black flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-red-500 print:text-red-600" />
                  {st.date} ({st.time})
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-zinc-500 font-bold block uppercase text-[10px]">Zal nomi</span>
                <span className="text-zinc-100 font-bold print:text-black flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-500 print:text-amber-600" />
                  {st.hall}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-zinc-500 font-bold block uppercase text-[10px]">O'rindiqlar</span>
                <span className="text-zinc-100 font-bold print:text-black">
                  {successBooking.seats.map(s => `Qator ${s.row}, Joy ${s.number}`).join(' | ')}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-zinc-500 font-bold block uppercase text-[10px]">Chipta soni</span>
                <span className="text-zinc-100 font-bold print:text-black">
                  {successBooking.ticketsCount} ta
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-900 print:border-zinc-300 grid grid-cols-2 gap-4">
              <div>
                <span className="text-zinc-500 text-[10px] uppercase font-bold block">Xaridor</span>
                <span className="text-zinc-200 font-bold text-xs print:text-black">
                  {successBooking.firstName} {successBooking.lastName}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 text-[10px] uppercase font-bold block">Jami to'lov</span>
                <span className="text-amber-500 font-extrabold text-sm print:text-black text-glow-gold">
                  {successBooking.totalPrice.toLocaleString('uz-UZ')} UZS
                </span>
              </div>
            </div>
          </div>

          {/* Right / QR Code & Barcode */}
          <div className="md:col-span-1 flex flex-col items-center justify-center border-t md:border-t-0 md:border-l border-dashed border-zinc-800 pt-6 md:pt-0 md:pl-6 print:border-zinc-300">
            {qrUrl ? (
              <img src={qrUrl} alt="QR Code Ticket" className="w-40 h-40 bg-white p-2 rounded-lg" />
            ) : (
              <div className="w-40 h-40 bg-zinc-900 animate-pulse rounded-lg" />
            )}
            <div className="text-center mt-3">
              <span className="text-[10px] text-zinc-500 block uppercase font-bold tracking-widest">Bron kodi</span>
              <span className="bg-zinc-900 border border-zinc-800 text-amber-500 print:bg-zinc-100 print:border-zinc-300 print:text-black font-mono font-black text-base px-3 py-1 rounded tracking-wider mt-1 inline-block">
                {successBooking.bookingCode}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-zinc-900 print:hidden">
          <button
            onClick={handlePrint}
            className="flex-grow flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-3 rounded-lg border border-zinc-800 transition-all cursor-pointer"
          >
            <Printer className="w-5 h-5" />
            Chiptani chop etish (PDF)
          </button>
          <button
            onClick={() => router.push('/movies')}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg shadow-neon-red transition-all cursor-pointer"
          >
            Katalogga qaytish
          </button>
        </div>
      </div>
    );
  }

  // RENDER 2: BOOKING SEAT MAP & CUSTOMER FORM
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Area: Seat Map and Showtime selection if needed (8 cols) */}
      <div className="lg:col-span-8 bg-zinc-950 border border-zinc-900 rounded-2xl p-4 sm:p-6 space-y-8">
        
        {/* Showtime selector (if missing) */}
        {!initialShowtime && (
          <div className="space-y-4 bg-black border border-zinc-900 p-4 rounded-xl">
            <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">Seansni tanlang:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={selectedMovieId}
                onChange={(e) => {
                  setSelectedMovieId(e.target.value);
                  setSelectedDate('');
                  setSelectedShowtime(null);
                }}
                className="bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-red-600"
              >
                <option value="">Filmni tanlang</option>
                {moviesList.map(m => (
                  <option key={m.id} value={m.id}>{m.title}</option>
                ))}
              </select>

              <select
                value={selectedDate}
                disabled={!selectedMovieId}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedShowtime(null);
                }}
                className="bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-red-600 disabled:opacity-40"
              >
                <option value="">Sanani tanlang</option>
                {filteredDates.map(d => (
                  <option key={d} value={d}>{getDayLabel(d)}</option>
                ))}
              </select>

              <select
                value={selectedShowtime ? selectedShowtime.id : ''}
                disabled={!selectedDate}
                onChange={(e) => {
                  const st = filteredShowtimes.find(x => x.id === e.target.value);
                  setSelectedShowtime(st);
                }}
                className="bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-red-600 disabled:opacity-40"
              >
                <option value="">Vaqt / Zal tanlang</option>
                {filteredShowtimes.map(st => (
                  <option key={st.id} value={st.id}>{st.time} ({st.hall}) - {st.price.toLocaleString()} UZS</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {selectedShowtime ? (
          <div className="space-y-10">
            {/* Movie info mini summary */}
            <div className="flex gap-4 bg-black border border-zinc-900 p-4 rounded-xl items-center">
              <img
                src={selectedShowtime.movie.posterUrl}
                alt={selectedShowtime.movie.title}
                className="w-14 aspect-[2/3] object-cover rounded border border-zinc-800 shrink-0"
              />
              <div className="space-y-1">
                <h3 className="text-zinc-100 font-bold text-sm sm:text-base">{selectedShowtime.movie.title}</h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
                  <span className="text-zinc-300 font-semibold">{getDayLabel(selectedShowtime.date)}</span>
                  <span>|</span>
                  <span className="text-zinc-300 font-bold">{selectedShowtime.time}</span>
                  <span>|</span>
                  <span className="text-amber-500 font-semibold uppercase">{selectedShowtime.hall}</span>
                </div>
              </div>
            </div>

            {/* SEAT GRID SYSTEM */}
            <div className="space-y-8">
              {/* Screen Graphic */}
              <div className="relative w-full max-w-md mx-auto py-2 text-center">
                <div className="h-1 bg-red-600 rounded-full shadow-[0_0_15px_#e50914] w-full" />
                <span className="block text-[10px] text-zinc-600 font-bold uppercase tracking-widest mt-2">
                  EKRAN (SAHNA)
                </span>
                {/* Cinema Projection Light Effect */}
                <div className="absolute top-1 left-0 right-0 h-10 bg-gradient-to-b from-red-600/5 to-transparent blur-md pointer-events-none" />
              </div>

              {/* Grid Box */}
              <div className="overflow-x-auto py-4">
                <div className="flex flex-col gap-2 min-w-[500px] justify-center items-center">
                  {rows.map(row => (
                    <div key={row} className="flex gap-2 items-center">
                      {/* Row Label Left */}
                      <span className="w-5 text-right text-xs font-bold text-zinc-600">{row}</span>

                      {/* Columns */}
                      {columns.map(col => {
                        const isSelected = selectedSeats.some(s => s.row === row && s.number === col);
                        const isBooked = localBookedSeats.some(s => s.row === row && s.number === col);
                        
                        return (
                          <button
                            key={col}
                            onClick={() => handleSeatClick(row, col)}
                            disabled={isBooked}
                            className={`w-8 h-8 rounded text-xs font-bold transition-all border flex items-center justify-center cursor-pointer ${
                              isBooked
                                ? 'bg-red-600 border-red-600 text-white cursor-not-allowed opacity-80'
                                : isSelected
                                ? 'bg-amber-500 border-amber-500 text-black shadow-neon-gold'
                                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-amber-500 hover:text-white'
                            }`}
                          >
                            {col}
                          </button>
                        );
                      })}

                      {/* Row Label Right */}
                      <span className="w-5 text-left text-xs font-bold text-zinc-600">{row}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Legends */}
              <div className="flex flex-wrap justify-center gap-6 pt-2 border-t border-zinc-900/60 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-zinc-900 border border-zinc-800 rounded" />
                  <span className="text-zinc-500">Bo'sh o'rindiq</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-amber-500 border border-amber-500 rounded" />
                  <span className="text-zinc-300">Siz tanlagan joy</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-600 border border-red-600 rounded" />
                  <span className="text-zinc-500">Band qilingan joy</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-24 text-center">
            <Film className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
            <h3 className="text-zinc-400 font-bold text-base">Seans tanlanmagan</h3>
            <p className="text-zinc-600 text-xs mt-1">Chiptalarni band qilish uchun yuqoridagi maydonlardan seansni tanlang.</p>
          </div>
        )}
      </div>

      {/* Right Area: Customer Info Form and Summary (4 cols) */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 space-y-6">
          <h3 className="text-base font-bold text-white uppercase tracking-wider border-b border-zinc-900 pb-3 flex items-center gap-2">
            <Ticket className="w-5 h-5 text-red-500" /> Buyurtma Tafsili
          </h3>

          <div className="space-y-4 text-xs sm:text-sm">
            <div className="flex justify-between py-2 border-b border-zinc-900/60">
              <span className="text-zinc-500">Seans narxi:</span>
              <span className="font-bold text-zinc-300">
                {selectedShowtime ? `${selectedShowtime.price.toLocaleString()} UZS` : '0 UZS'}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-900/60">
              <span className="text-zinc-500">Tanlangan joylar:</span>
              <span className="font-bold text-zinc-200">
                {selectedSeats.length > 0
                  ? selectedSeats.map(s => `${s.row}-${s.number}`).join(', ')
                  : "Tanlanmagan"}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-900/60">
              <span className="text-zinc-500">Chiptalar soni:</span>
              <span className="font-bold text-zinc-200">{selectedSeats.length} ta</span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-900/60 items-center">
              <span className="text-zinc-500 font-bold uppercase text-[10px]">Jami to'lov:</span>
              <span className="font-extrabold text-amber-500 text-glow-gold text-lg">
                {selectedShowtime
                  ? `${(selectedShowtime.price * selectedSeats.length).toLocaleString()} UZS`
                  : '0 UZS'}
              </span>
            </div>
          </div>

          {/* Form fields */}
          <form onSubmit={handleFormSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-500 uppercase flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Ism <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                placeholder="Ismingiz"
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all placeholder:text-zinc-700"
                required
                disabled={!selectedShowtime}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-500 uppercase flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Familiya <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                placeholder="Familiyangiz"
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all placeholder:text-zinc-700"
                required
                disabled={!selectedShowtime}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-500 uppercase flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> Telefon <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="+998991234567"
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all placeholder:text-zinc-700"
                required
                disabled={!selectedShowtime}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !selectedShowtime || selectedSeats.length === 0}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-zinc-800 text-white font-bold py-3.5 rounded-lg text-sm transition-all shadow-neon-red uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {loading ? 'Band qilinmoqda...' : 'Chiptalarni band qilish'}
            </button>
          </form>
        </div>

        {/* Security Warning box */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 flex gap-3 text-xs text-zinc-500 leading-relaxed items-start">
          <AlertCircle className="w-5 h-5 text-amber-500/80 shrink-0 mt-0.5" />
          <p>
            * Diqqat! Band qilingan chiptalarni seans boshlanishidan kamida 30 daqiqa oldin kinoteatr kassasidan to'lov qilib olib ketishingiz kerak. Aks holda buyurtmangiz bekor qilinadi.
          </p>
        </div>
      </div>
    </div>
  );
}
