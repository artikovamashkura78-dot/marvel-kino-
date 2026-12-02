import React from 'react';
import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import { authOptions } from '../../api/auth/[...nextauth]/route';
import prisma from '@/lib/prisma';
import AdminMoviesClient from '@/components/AdminMoviesClient';

export const revalidate = 0; // Always pull fresh data for admin

export default async function AdminMoviesPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/admin');
  }

  // Fetch movies from DB
  const movies = await prisma.movie.findMany({
    orderBy: { releaseYear: 'desc' }
  });

  // Extract unique genres
  const uniqueGenresSet = new Set();
  movies.forEach(m => {
    if (m.genre) {
      m.genre.split(',').forEach(g => {
        const trimmed = g.trim();
        if (trimmed) uniqueGenresSet.add(trimmed);
      });
    }
  });

  const genresList = Array.from(uniqueGenresSet).sort();

  return (
    <AdminMoviesClient 
      initialMovies={movies} 
      genresList={genresList} 
    />
  );
}
