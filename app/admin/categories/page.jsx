import React from 'react';
import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import { authOptions } from '../../api/auth/[...nextauth]/route';
import prisma from '@/lib/prisma';
import AdminCategoriesClient from '@/components/AdminCategoriesClient';

export const revalidate = 0; // Fresh categories list for admin

export default async function AdminCategoriesPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/admin');
  }

  // Fetch categories
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' }
  });

  return (
    <AdminCategoriesClient initialCategories={categories} />
  );
}
