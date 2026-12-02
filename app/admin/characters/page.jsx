import React from 'react';
import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import { authOptions } from '../../api/auth/[...nextauth]/route';
import prisma from '@/lib/prisma';
import AdminCharactersClient from '@/components/AdminCharactersClient';

export const revalidate = 0; // Fresh list of characters for admin

export default async function AdminCharactersPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/admin');
  }

  // Fetch characters
  const characters = await prisma.character.findMany({
    orderBy: { name: 'asc' }
  });

  return (
    <AdminCharactersClient initialCharacters={characters} />
  );
}
