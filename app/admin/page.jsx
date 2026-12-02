'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import AdminLoginForm from '@/components/AdminLoginForm';
import { ShieldCheck } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  
  const [progress, setProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // 2.5 second animation: 1% to 100% (every 25ms, increment by 1)
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsLoaded(true);
          return 100;
        }
        return prev + 1;
      });
    }, 25);

    return () => clearInterval(interval);
  }, []);

  // Handle post-loading transitions
  useEffect(() => {
    if (isLoaded) {
      if (status === 'authenticated') {
        router.replace('/admin/dashboard');
      }
    }
  }, [isLoaded, status, router]);

  // Loading Screen Layout
  if (!isLoaded) {
    return (
      <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center px-4 select-none">
        <div className="max-w-md w-full space-y-8 text-center">
          {/* Glowing Red Skewed Marvel Logo */}
          <div className="animate-pulse">
            <span className="marvel-logo text-4xl sm:text-5xl font-black px-6 py-1 shadow-[0_0_30px_#e50914]">
              MARVEL
            </span>
            <span className="text-zinc-100 font-extrabold text-2xl tracking-wider block mt-3 text-glow-red uppercase">
              Admin Panel
            </span>
          </div>

          <div className="space-y-4 pt-10">
            {/* Status text */}
            <p className="text-red-500 font-mono text-xs uppercase tracking-[0.2em] font-semibold animate-pulse">
              ENTERING MARVEL ADMIN... {progress}%
            </p>

            {/* Glowing progress bar */}
            <div className="w-full h-2 bg-zinc-950 rounded-full border border-zinc-900 overflow-hidden shadow-[0_0_10px_rgba(229,9,20,0.1)]">
              <div 
                className="h-full bg-gradient-to-r from-red-700 to-red-500 transition-all duration-75 shadow-neon-red"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Redirecting state if already logged in (brief visual cleanup while redirecting)
  if (status === 'authenticated') {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-zinc-500 text-xs tracking-wider uppercase font-semibold">Dashboardga yo'naltirilmoqda...</p>
        </div>
      </div>
    );
  }

  // Normal login form view if unauthenticated
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-8 bg-zinc-950 border border-zinc-900 rounded-2xl p-6 sm:p-8 shadow-2xl hover:border-red-600/30 transition-all duration-300">
        {/* Brand Header */}
        <div className="text-center">
          <span className="marvel-logo text-3xl font-black px-4 py-1">MARVEL</span>
          <span className="text-zinc-100 font-extrabold text-xl tracking-wider block mt-2">ADMIN PANEL</span>
          <p className="mt-2 text-zinc-500 text-xs uppercase tracking-wider font-semibold">Tizimga kirish</p>
        </div>

        {/* Client Login Form Component */}
        <AdminLoginForm />
      </div>
    </div>
  );
}
