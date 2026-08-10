'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getAccounts(filters?: { type?: string; parentOnly?: boolean; activeOnly?: boolean }) {
  const where: any = {};
  if (filters?.type) where.type = filters.type;
  if (filters?.parentOnly !== undefined) where.isParent = filters.parentOnly;
  if (filters?.activeOnly !== false) where.isActive = true;

  return prisma.account.findMany({
    where,
    orderBy: { code: 'asc' },
    include: { parent: { select: { code: true, name: true } } },
  });
}

export async function createAccount(data: {
  code: string;
  name: string;
  type: string;
  subType?: string;
  normalBalance: string;
  cashFlowType?: string;
  parentId?: string;
  description?: string;
}) {
  try {
    const acc = await prisma.account.create({ data });
    revalidatePath('/master/coa');
    return { success: true, id: acc.id };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function updateAccount(id: string, data: Partial<{
  name: string;
  description: string;
  isActive: boolean;
  cashFlowType: string;
}>) {
  try {
    await prisma.account.update({ where: { id }, data });
    revalidatePath('/master/coa');
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function getAccountsForSelect() {
  return prisma.account.findMany({
    where: { isActive: true, isParent: false },
    orderBy: { code: 'asc' },
    select: { id: true, code: true, name: true, type: true, normalBalance: true },
  });
}
