'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { useToast } from './Toast';
import { KeyRound, User, LogIn } from 'lucide-react';

export default function AdminLoginForm() {
  const router = useRouter();
  const { showToast } = useToast();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      showToast("Iltimos, barcha maydonlarni to'ldiring.", "error");
      return;
    }

    setLoading(true);

    try {
      const res = await signIn('credentials', {
        username,
        password,
        redirect: false
      });

      if (res?.error) {
        showToast(res.error || "Noto'g'ri login yoki parol.", "error");
      } else {
        showToast("Tizimga kirildi! Xush kelibsiz.", "success");
        router.replace('/admin/dashboard');
        router.refresh();
      }
    } catch (error) {
      console.error(error);
      showToast("Tizimga kirishda xatolik yuz berdi.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-zinc-500 uppercase flex items-center gap-1.5">
          <User className="w-4 h-4 text-zinc-500" /> Admin Logini
        </label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="admin"
          className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all placeholder:text-zinc-700"
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-zinc-500 uppercase flex items-center gap-1.5">
          <KeyRound className="w-4 h-4 text-zinc-500" /> Admin Paroli
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all placeholder:text-zinc-700"
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-zinc-800 text-white font-bold py-3.5 rounded-lg text-sm transition-all shadow-neon-red uppercase tracking-wider cursor-pointer pt-3"
      >
        <LogIn className="w-4 h-4" />
        {loading ? 'Kirilmoqda...' : 'Tizimga kirish'}
      </button>
    </form>
  );
}
