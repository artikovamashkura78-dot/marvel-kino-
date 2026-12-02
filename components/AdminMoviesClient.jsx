'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useToast } from './Toast';
import { 
  Search, Film, Plus, Edit2, Trash2, X, AlertTriangle, Eye, Video, Star, Clock, Calendar, ShieldCheck 
} from 'lucide-react';

const INITIAL_FORM_STATE = {
  title: '',
  titleEn: '',
  genre: '',
  duration: 120,
  rating: 7.5,
  description: '',
  releaseYear: new Date().getFullYear(),
  posterUrl: '',
  trailerUrl: '',
  bannerUrl: '',
  isPopular: false,
  isNowShowing: true,
  isComingSoon: false,
  releaseDate: '',
  director: '',
  status: 'Released'
};

export default function AdminMoviesClient({ initialMovies = [], genresList = [] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // all, nowShowing, comingSoon, popular

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [deletingMovie, setDeletingMovie] = useState(null);

  // Form State
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);

  const openAddModal = () => {
    setEditingMovie(null);
    setFormData(INITIAL_FORM_STATE);
    setIsFormOpen(true);
  };

  const openEditModal = (movie) => {
    setEditingMovie(movie);
    setFormData({
      title: movie.title || '',
      titleEn: movie.titleEn || '',
      genre: movie.genre || '',
      duration: movie.duration || 120,
      rating: movie.rating || 7.5,
      description: movie.description || '',
      releaseYear: movie.releaseYear || new Date().getFullYear(),
      posterUrl: movie.posterUrl || '',
      trailerUrl: movie.trailerUrl || '',
      bannerUrl: movie.bannerUrl || '',
      isPopular: !!movie.isPopular,
      isNowShowing: !!movie.isNowShowing,
      isComingSoon: !!movie.isComingSoon,
      releaseDate: movie.releaseDate || '',
      director: movie.director || '',
      status: movie.status || 'Released'
    });
    setIsFormOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.genre.trim()) {
      showToast("Film nomi va janri majburiy maydonlardir.", "error");
      return;
    }

    const payload = {
      ...formData,
      duration: parseInt(formData.duration, 10) || 120,
      rating: parseFloat(formData.rating) || 7.5,
      releaseYear: parseInt(formData.releaseYear, 10) || new Date().getFullYear()
    };

    const url = editingMovie ? `/api/movies/${editingMovie.id}` : '/api/movies';
    const method = editingMovie ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Amalni bajarishda xatolik yuz berdi.", "error");
      } else {
        showToast(
          editingMovie ? "Film muvaffaqiyatli yangilandi!" : "Yangi film muvaffaqiyatli qo'shildi!",
          "success"
        );
        setIsFormOpen(false);
        startTransition(() => {
          router.refresh();
        });
      }
    } catch (err) {
      console.error(err);
      showToast("Tizimda xatolik yuz berdi. Iltimos, qayta urinib ko'ring.", "error");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingMovie) return;

    try {
      const res = await fetch(`/api/movies/${deletingMovie.id}`, {
        method: 'DELETE'
      });

      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || "Filmni o'chirishda xatolik yuz berdi.", "error");
      } else {
        showToast("Film o'chirildi.", "success");
        setDeletingMovie(null);
        startTransition(() => {
          router.refresh();
        });
      }
    } catch (err) {
      console.error(err);
      showToast("Tizimda xatolik yuz berdi.", "error");
    }
  };

  // Filter movies local logic
  const filteredMovies = initialMovies.filter(movie => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = 
      (movie.title && movie.title.toLowerCase().includes(q)) ||
      (movie.titleEn && movie.titleEn.toLowerCase().includes(q)) ||
      (movie.director && movie.director.toLowerCase().includes(q));

    const matchesGenre = 
      selectedGenre === 'all' || 
      (movie.genre && movie.genre.toLowerCase().includes(selectedGenre.toLowerCase()));

    let matchesStatus = true;
    if (statusFilter === 'nowShowing') {
      matchesStatus = movie.isNowShowing;
    } else if (statusFilter === 'comingSoon') {
      matchesStatus = movie.isComingSoon;
    } else if (statusFilter === 'popular') {
      matchesStatus = movie.isPopular;
    }

    return matchesSearch && matchesGenre && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top action block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-900 pb-5">
        <div>
          <h1 className="text-2xl font-black text-white uppercase flex items-center gap-2">
            <Film className="w-5 h-5 text-red-500" /> Filmlar Boshqaruvi
          </h1>
          <p className="text-zinc-500 text-xs mt-1">Marvel filmlari katalogi CRUD boshqaruvi</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Yangi film
        </button>
      </div>

      {/* Search and filter toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-zinc-950 border border-zinc-900 p-4 rounded-xl">
        {/* Search */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Nomi yoki rejissyor bo'yicha qidirish..."
            className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg pl-10 pr-4 py-2 text-xs focus:outline-none focus:border-red-600 transition-all placeholder:text-zinc-600"
          />
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        {/* Genre dropdown */}
        <select
          value={selectedGenre}
          onChange={(e) => setSelectedGenre(e.target.value)}
          className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-red-600 cursor-pointer"
        >
          <option value="all">Barcha janrlar</option>
          {genresList.map(genre => (
            <option key={genre} value={genre}>{genre}</option>
          ))}
        </select>

        {/* Status filter tabs */}
        <div className="flex bg-zinc-900 p-0.5 rounded-lg border border-zinc-800">
          {[
            { value: 'all', label: 'Barchasi' },
            { value: 'nowShowing', label: 'Ekranda' },
            { value: 'comingSoon', label: 'Tez kunda' },
            { value: 'popular', label: 'Mashhur' }
          ].map(opt => (
            <button
              key={opt.value}
              onClick={() => setStatusFilter(opt.value)}
              className={`flex-1 py-1 text-[10px] font-bold uppercase rounded tracking-wider transition-all cursor-pointer ${
                statusFilter === opt.value
                  ? 'bg-red-600 text-white'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Movies Table / List Grid */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-zinc-900 text-zinc-500 font-bold uppercase tracking-wider bg-zinc-900/20">
                <th className="py-3 px-4 w-12">Poster</th>
                <th className="py-3 px-4">Film nomi</th>
                <th className="py-3 px-4">Janri</th>
                <th className="py-3 px-4">Rejissyor</th>
                <th className="py-3 px-4">Reyting / Davomiyligi</th>
                <th className="py-3 px-4">Sanasi / Statusi</th>
                <th className="py-3 px-4 text-center">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {filteredMovies.map((movie) => (
                <tr key={movie.id} className="border-b border-zinc-900/60 text-zinc-300 hover:bg-zinc-900/20 transition-colors">
                  {/* Poster */}
                  <td className="py-2.5 px-4">
                    {movie.posterUrl ? (
                      <img
                        src={movie.posterUrl}
                        alt={movie.title}
                        className="w-8 aspect-[2/3] object-cover rounded border border-zinc-800 shrink-0"
                      />
                    ) : (
                      <div className="w-8 aspect-[2/3] bg-zinc-900 rounded border border-zinc-800 flex items-center justify-center text-[8px] text-zinc-600">
                        N/A
                      </div>
                    )}
                  </td>
                  {/* Title info */}
                  <td className="py-2.5 px-4">
                    <h3 className="font-bold text-zinc-200">{movie.title}</h3>
                    <p className="text-[10px] text-zinc-500 italic mt-0.5">{movie.titleEn}</p>
                  </td>
                  {/* Genre */}
                  <td className="py-2.5 px-4 max-w-[150px] truncate font-medium text-zinc-400">
                    {movie.genre}
                  </td>
                  {/* Director */}
                  <td className="py-2.5 px-4 text-zinc-400 font-semibold">
                    {movie.director || "Noma'lum"}
                  </td>
                  {/* Rating / Duration */}
                  <td className="py-2.5 px-4 space-y-1">
                    <span className="flex items-center gap-1 font-bold text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      {movie.rating}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-zinc-500 font-medium">
                      <Clock className="w-3 h-3 text-red-500" />
                      {movie.duration} daqiqa
                    </span>
                  </td>
                  {/* Release date / Status */}
                  <td className="py-2.5 px-4 space-y-1">
                    <span className="flex items-center gap-1 text-[10px] text-zinc-400 font-bold">
                      <Calendar className="w-3.5 h-3.5 text-zinc-600" />
                      {movie.releaseDate || `${movie.releaseYear}-yil`}
                    </span>
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                      movie.isNowShowing 
                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' 
                        : 'bg-amber-500/10 border border-amber-500/20 text-amber-500'
                    }`}>
                      {movie.status || (movie.isNowShowing ? 'Released' : 'Coming Soon')}
                    </span>
                  </td>
                  {/* Actions */}
                  <td className="py-2.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        href={`/movies/${movie.id}`}
                        target="_blank"
                        className="p-1.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white rounded transition-colors"
                        title="Ko'rish"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() => openEditModal(movie)}
                        className="p-1.5 bg-zinc-900 border border-zinc-800 hover:border-amber-500/40 text-zinc-400 hover:text-amber-500 rounded transition-colors cursor-pointer"
                        title="Tahrirlash"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingMovie(movie)}
                        className="p-1.5 bg-zinc-900 border border-zinc-800 hover:border-red-500/40 text-zinc-400 hover:text-red-500 rounded transition-colors cursor-pointer"
                        title="O'chirish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredMovies.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-600 italic">
                    Hech qanday film topilmadi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: ADD / EDIT MOVIE FORM */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 relative">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-black text-white uppercase border-b border-zinc-900 pb-3 mb-6">
              {editingMovie ? "Filmni Tahrirlash" : "Yangi Film Qo'shish"}
            </h2>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Film nomi (O'zbekcha) *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Masalan: Temir odam"
                    className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Inglizcha nomi</label>
                  <input
                    type="text"
                    name="titleEn"
                    value={formData.titleEn}
                    onChange={handleInputChange}
                    placeholder="Masalan: Iron Man"
                    className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Janri * (vergul bilan ajrating)</label>
                  <input
                    type="text"
                    name="genre"
                    value={formData.genre}
                    onChange={handleInputChange}
                    placeholder="Jangari, Sarguzasht, Fantastika"
                    className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Rejissyor</label>
                  <input
                    type="text"
                    name="director"
                    value={formData.director}
                    onChange={handleInputChange}
                    placeholder="Jon Favreau"
                    className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 uppercase">IMDb Reyting</label>
                  <input
                    type="number"
                    step="0.1"
                    name="rating"
                    value={formData.rating}
                    onChange={handleInputChange}
                    className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Davomiyligi (daqiqa)</label>
                  <input
                    type="number"
                    name="duration"
                    value={formData.duration}
                    onChange={handleInputChange}
                    className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Chiqqan yili</label>
                  <input
                    type="number"
                    name="releaseYear"
                    value={formData.releaseYear}
                    onChange={handleInputChange}
                    className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Namoyish sanasi (YYYY-MM-DD)</label>
                  <input
                    type="text"
                    name="releaseDate"
                    value={formData.releaseDate}
                    onChange={handleInputChange}
                    placeholder="2008-05-02"
                    className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Tizimdagi Statusi</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-red-600 cursor-pointer"
                  >
                    <option value="Released">Released (Namoyish etilgan)</option>
                    <option value="Coming Soon">Coming Soon (Tez kunda)</option>
                  </select>
                </div>
              </div>

              {/* Poster & Backdrop */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Poster Rasm URL</label>
                <input
                  type="text"
                  name="posterUrl"
                  value={formData.posterUrl}
                  onChange={handleInputChange}
                  placeholder="https://image.tmdb.org/t/p/w500/..."
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Banner Backdrop URL</label>
                <input
                  type="text"
                  name="bannerUrl"
                  value={formData.bannerUrl}
                  onChange={handleInputChange}
                  placeholder="https://image.tmdb.org/t/p/original/..."
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">YouTube Treyler Embed URL</label>
                <input
                  type="text"
                  name="trailerUrl"
                  value={formData.trailerUrl}
                  onChange={handleInputChange}
                  placeholder="https://www.youtube.com/embed/..."
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Tavsif (Description)</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Film haqida qisqacha ma'lumot yozing..."
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600 resize-none"
                />
              </div>

              {/* Flags */}
              <div className="bg-zinc-900/60 p-4 border border-zinc-900 rounded-lg flex flex-wrap gap-6 text-xs font-bold uppercase text-zinc-400">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="isPopular"
                    checked={formData.isPopular}
                    onChange={handleInputChange}
                    className="w-4 h-4 accent-red-600"
                  />
                  Mashhur (Popular)
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="isNowShowing"
                    checked={formData.isNowShowing}
                    onChange={handleInputChange}
                    className="w-4 h-4 accent-red-600"
                  />
                  Hozir namoyishda
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="isComingSoon"
                    checked={formData.isComingSoon}
                    onChange={handleInputChange}
                    className="w-4 h-4 accent-red-600"
                  />
                  Tez kunda kutilmoqda
                </label>
              </div>

              {/* Form buttons */}
              <div className="pt-4 border-t border-zinc-900 flex justify-end gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 rounded-lg font-bold border border-zinc-800 transition-colors cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isPending ? "Saqlanmoqda..." : "Saqlash"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: DELETE CONFIRMATION */}
      {deletingMovie && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 max-w-sm w-full space-y-4 text-center">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-zinc-200 font-bold text-base uppercase">O'chirishni tasdiqlaysizmi?</h3>
              <p className="text-zinc-500 text-xs leading-normal">
                Siz haqiqatdan ham <strong className="text-zinc-300">"{deletingMovie.title}"</strong> filmini o'chirib tashlamoqchimisiz? Ushbu amal ortga qaytarilmaydi.
              </p>
            </div>
            <div className="flex gap-3 justify-center text-xs pt-2">
              <button
                type="button"
                onClick={() => setDeletingMovie(null)}
                className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 border border-zinc-800 rounded-lg font-semibold transition-colors cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isPending}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                {isPending ? "O'chirilmoqda..." : "Ha, o'chirilsin"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}