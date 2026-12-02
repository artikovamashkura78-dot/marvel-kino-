'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from './Toast';
import { 
  Search, ShieldAlert, Plus, Edit2, Trash2, X, AlertTriangle, Eye, Sparkles, Smile, Star 
} from 'lucide-react';

export default function AdminCharactersClient({ initialCharacters }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, Active, Retired, Deceased

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState(null);
  const [deletingCharacter, setDeletingCharacter] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    realName: '',
    image: '',
    description: '',
    movies: '',
    status: 'Active'
  });

  const openAddModal = () => {
    setEditingCharacter(null);
    setFormData({
      name: '',
      realName: '',
      image: '',
      description: '',
      movies: '',
      status: 'Active'
    });
    setIsFormOpen(true);
  };

  const openEditModal = (char) => {
    setEditingCharacter(char);
    setFormData({
      name: char.name || '',
      realName: char.realName || '',
      image: char.image || '',
      description: char.description || '',
      movies: char.movies || '',
      status: char.status || 'Active'
    });
    setIsFormOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.realName) {
      showToast("Qahramon nomi va haqiqiy ismi kiritilishi shart.", "error");
      return;
    }

    const url = editingCharacter ? `/api/characters/${editingCharacter.id}` : '/api/characters';
    const method = editingCharacter ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Xatolik yuz berdi.", "error");
      } else {
        showToast(
          editingCharacter ? "Qahramon muvaffaqiyatli yangilandi!" : "Yangi qahramon muvaffaqiyatli qo'shildi!",
          "success"
        );
        setIsFormOpen(false);
        startTransition(() => {
          router.refresh();
        });
      }
    } catch (err) {
      console.error(err);
      showToast("Tizimda xatolik yuz berdi.", "error");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingCharacter) return;

    try {
      const res = await fetch(`/api/characters/${deletingCharacter.id}`, {
        method: 'DELETE'
      });

      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || "O'chirishda xatolik yuz berdi.", "error");
      } else {
        showToast("Qahramon o'chirildi.", "success");
        setDeletingCharacter(null);
        startTransition(() => {
          router.refresh();
        });
      }
    } catch (err) {
      console.error(err);
      showToast("Tizimda xatolik yuz berdi.", "error");
    }
  };

  // Local filtering logic
  const filteredCharacters = initialCharacters.filter(char => {
    const matchesSearch = 
      char.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      char.realName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      char.movies.toLowerCase().includes(searchQuery.toLowerCase()) ||
      char.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = 
      statusFilter === 'all' || 
      char.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-900 pb-5">
        <div>
          <h1 className="text-2xl font-black text-white uppercase flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-500" /> Qahramonlar Boshqaruvi
          </h1>
          <p className="text-zinc-500 text-xs mt-1">Marvel superqahramonlari ma'lumotlar bazasi</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-neon-red cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Yangi qahramon
        </button>
      </div>

      {/* Filter toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-zinc-950 border border-zinc-900 p-4 rounded-xl">
        {/* Search */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Qahramon nomi, haqiqiy ismi yoki film bo'yicha qidirish..."
            className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg pl-10 pr-4 py-2 text-xs focus:outline-none focus:border-red-600 transition-all placeholder:text-zinc-650"
          />
          <Search className="w-4 h-4 text-zinc-650 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        {/* Status filter tabs */}
        <div className="flex bg-zinc-900 p-0.5 rounded-lg border border-zinc-800">
          {[
            { value: 'all', label: 'Barchasi' },
            { value: 'Active', label: 'Faol' },
            { value: 'Retired', label: 'Iste\'foda' },
            { value: 'Deceased', label: 'Vafot etgan' }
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

      {/* List / Table */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-zinc-900 text-zinc-500 font-bold uppercase tracking-wider bg-zinc-900/10">
                <th className="py-3 px-4 w-12">Rasm</th>
                <th className="py-3 px-4">Qahramon nomi</th>
                <th className="py-3 px-4">Haqiqiy ismi</th>
                <th className="py-3 px-4">Filmlari</th>
                <th className="py-3 px-4">Tavsifi</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {filteredCharacters.map((char) => (
                <tr key={char.id} className="border-b border-zinc-900/60 text-zinc-300 hover:bg-zinc-900/10">
                  {/* Image */}
                  <td className="py-2.5 px-4">
                    <img
                      src={char.image || '/images/character-placeholder.jpg'}
                      alt={char.name}
                      className="w-8 h-8 object-cover rounded-full border border-zinc-800"
                    />
                  </td>
                  {/* Name */}
                  <td className="py-2.5 px-4 font-bold text-zinc-200">
                    {char.name}
                  </td>
                  {/* Real Name */}
                  <td className="py-2.5 px-4 text-zinc-450">
                    {char.realName}
                  </td>
                  {/* Movies */}
                  <td className="py-2.5 px-4 max-w-[150px] truncate text-zinc-400 font-medium">
                    {char.movies || 'Nomalum'}
                  </td>
                  {/* Description */}
                  <td className="py-2.5 px-4 max-w-[200px] truncate text-zinc-500">
                    {char.description}
                  </td>
                  {/* Status */}
                  <td className="py-2.5 px-4 text-center">
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                      char.status === 'Active' 
                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' 
                        : char.status === 'Retired'
                        ? 'bg-amber-500/10 border border-amber-500/20 text-amber-500'
                        : 'bg-red-500/10 border border-red-500/20 text-red-500'
                    }`}>
                      {char.status === 'Active' ? 'Faol' : char.status === 'Retired' ? 'Iste\'foda' : 'Vafot etgan'}
                    </span>
                  </td>
                  {/* Actions */}
                  <td className="py-2.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openEditModal(char)}
                        className="p-1.5 bg-zinc-900 border border-zinc-800 hover:border-amber-500/40 text-zinc-450 hover:text-amber-500 rounded transition-colors cursor-pointer"
                        title="Tahrirlash"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingCharacter(char)}
                        className="p-1.5 bg-zinc-900 border border-zinc-800 hover:border-red-500/40 text-zinc-455 hover:text-red-500 rounded transition-colors cursor-pointer"
                        title="O'chirish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredCharacters.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-650 italic">
                    Qahramonlar ro'yxati bo'sh.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: ADD / EDIT FORM */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto animate-pulse-subtle">
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl max-w-lg w-full shadow-2xl p-6 relative">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-black text-white uppercase border-b border-zinc-900 pb-3 mb-6">
              {editingCharacter ? "Qahramonni Tahrirlash" : "Yangi Qahramon Qo'shish"}
            </h2>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Qahramon taxallusi *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Masalan: Iron Man"
                    className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                    required
                  />
                </div>
                {/* Real Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Haqiqiy ismi *</label>
                  <input
                    type="text"
                    name="realName"
                    value={formData.realName}
                    onChange={handleInputChange}
                    placeholder="Masalan: Tony Stark"
                    className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                    required
                  />
                </div>
              </div>

              {/* Image URL */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Rasm URL</label>
                <input
                  type="text"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  placeholder="https://image.tmdb.org/t/p/w500/..."
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                />
              </div>

              {/* Status */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Statusi</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-red-600 cursor-pointer"
                >
                  <option value="Active">Active (Faol)</option>
                  <option value="Retired">Retired (Nafaqadagi / Iste'foda)</option>
                  <option value="Deceased">Deceased (Qurbon bo'lgan / Vafot etgan)</option>
                </select>
              </div>

              {/* Movies list */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Qatnashgan filmlari (vergul bilan ajrating)</label>
                <input
                  type="text"
                  name="movies"
                  value={formData.movies}
                  onChange={handleInputChange}
                  placeholder="Iron Man, Iron Man 2, Avengers: Endgame"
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
                  rows={4}
                  placeholder="Qahramonning kelib chiqishi, super-kuchi yoki qurollari haqida yozing..."
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600 resize-none"
                />
              </div>

              {/* Form buttons */}
              <div className="pt-4 border-t border-zinc-900 flex justify-end gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-850 text-zinc-450 rounded-lg font-bold border border-zinc-800 transition-colors cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold shadow-neon-red transition-colors cursor-pointer"
                >
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: DELETE CONFIRMATION */}
      {deletingCharacter && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 max-w-sm w-full space-y-4 text-center">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-zinc-200 font-bold text-base uppercase">O'chirishni tasdiqlaysizmi?</h3>
              <p className="text-zinc-550 text-xs leading-normal">
                Siz haqiqatdan ham qahramonlar ro'yxatidan <strong className="text-zinc-300">"{deletingCharacter.name}"</strong> ni o'chirib tashlamoqchimisiz?
              </p>
            </div>
            <div className="flex gap-3 justify-center text-xs pt-2">
              <button
                onClick={() => setDeletingCharacter(null)}
                className="px-4 py-2 bg-zinc-900 hover:bg-zinc-850 text-zinc-450 border border-zinc-800 rounded-lg font-semibold transition-colors cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition-colors cursor-pointer"
              >
                Ha, o'chirilsin
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
