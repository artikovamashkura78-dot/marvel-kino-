'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from './Toast';
import { 
  Search, Tag, Plus, Edit2, Trash2, X, AlertTriangle 
} from 'lucide-react';

export default function AdminCategoriesClient({ initialCategories }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  const openAddModal = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      description: ''
    });
    setIsFormOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name || '',
      description: cat.description || ''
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
    if (!formData.name) {
      showToast("Kategoriya nomi majburiy.", "error");
      return;
    }

    const url = editingCategory ? `/api/categories/${editingCategory.id}` : '/api/categories';
    const method = editingCategory ? 'PUT' : 'POST';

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
          editingCategory ? "Kategoriya muvaffaqiyatli yangilandi!" : "Yangi kategoriya muvaffaqiyatli qo'shildi!",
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
    if (!deletingCategory) return;

    try {
      const res = await fetch(`/api/categories/${deletingCategory.id}`, {
        method: 'DELETE'
      });

      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || "O'chirishda xatolik yuz berdi.", "error");
      } else {
        showToast("Kategoriya o'chirildi.", "success");
        setDeletingCategory(null);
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
  const filteredCategories = initialCategories.filter(cat => {
    const matchesSearch = 
      cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (cat.description && cat.description.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-900 pb-5">
        <div>
          <h1 className="text-2xl font-black text-white uppercase flex items-center gap-2">
            <Tag className="w-5 h-5 text-red-500" /> Kategoriyalar Boshqaruvi
          </h1>
          <p className="text-zinc-500 text-xs mt-1">Kino va sahna janrlari / kategoriyalari boshqaruvi</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-neon-red cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Yangi kategoriya
        </button>
      </div>

      {/* Filter toolbar */}
      <div className="bg-zinc-950 border border-zinc-900 p-4 rounded-xl">
        {/* Search */}
        <div className="relative max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Kategoriya nomi yoki tavsif bo'yicha qidirish..."
            className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg pl-10 pr-4 py-2 text-xs focus:outline-none focus:border-red-600 transition-all placeholder:text-zinc-650"
          />
          <Search className="w-4 h-4 text-zinc-655 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* List / Table */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-zinc-900 text-zinc-500 font-bold uppercase tracking-wider bg-zinc-900/10">
                <th className="py-3 px-4">Kategoriya nomi</th>
                <th className="py-3 px-4">Tavsifi</th>
                <th className="py-3 px-4 text-center">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {filteredCategories.map((cat) => (
                <tr key={cat.id} className="border-b border-zinc-900/60 text-zinc-300 hover:bg-zinc-900/10">
                  {/* Name */}
                  <td className="py-3.5 px-4 font-bold text-zinc-200">
                    {cat.name}
                  </td>
                  {/* Description */}
                  <td className="py-3.5 px-4 text-zinc-450">
                    {cat.description || <span className="text-zinc-650 italic">Tavsif kiritilmagan</span>}
                  </td>
                  {/* Actions */}
                  <td className="py-3.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openEditModal(cat)}
                        className="p-1.5 bg-zinc-900 border border-zinc-800 hover:border-amber-500/40 text-zinc-400 hover:text-amber-500 rounded transition-colors cursor-pointer"
                        title="Tahrirlash"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingCategory(cat)}
                        className="p-1.5 bg-zinc-900 border border-zinc-800 hover:border-red-500/40 text-zinc-400 hover:text-red-500 rounded transition-colors cursor-pointer"
                        title="O'chirish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredCategories.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-12 text-center text-zinc-650 italic">
                    Kategoriyalar ro'yxati bo'sh.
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
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl max-w-md w-full shadow-2xl p-6 relative">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-black text-white uppercase border-b border-zinc-900 pb-3 mb-6">
              {editingCategory ? "Kategoriyani Tahrirlash" : "Yangi Kategoriya Qo'shish"}
            </h2>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Kategoriya nomi *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Masalan: Jangari"
                  className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                  required
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Tavsifi (Description)</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="Kategoriya haqida qisqacha ma'lumot yozing..."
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
      {deletingCategory && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 max-w-sm w-full space-y-4 text-center">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-zinc-200 font-bold text-base uppercase">O'chirishni tasdiqlaysizmi?</h3>
              <p className="text-zinc-550 text-xs leading-normal">
                Siz haqiqatdan ham kategoriyalar ro'yxatidan <strong className="text-zinc-300">"{deletingCategory.name}"</strong> ni o'chirib tashlamoqchimisiz?
              </p>
            </div>
            <div className="flex gap-3 justify-center text-xs pt-2">
              <button
                onClick={() => setDeletingCategory(null)}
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
