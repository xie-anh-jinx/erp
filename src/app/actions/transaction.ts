'use server';

import { createTransaction, TransactionInput } from '@/lib/accounting/journal-engine';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function createTransactionAction(data: TransactionInput) {
  try {
    const tx = await createTransaction(data);
    revalidatePath('/');
    revalidatePath('/transactions');
    revalidatePath('/ledger');
    revalidatePath('/reports/trial-balance');
    revalidatePath('/reports/balance-sheet');
    revalidatePath('/reports/income-statement');
    return { success: true, id: tx.id };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function getTransactions(filters: {
  type?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const { type, startDate, endDate, search, limit = 20, offset = 0 } = filters;
  const where: any = {};
  if (type) where.type = type;
  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date.gte = new Date(startDate);
    if (endDate) where.date.lte = new Date(endDate);
  }
  if (search) {
    where.OR = [
      { description: { contains: search } },
      { reference: { contains: search } },
    ];
  }

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
      take: limit,
      skip: offset,
      include: {
        journalEntries: {
          include: {
            lines: {
              include: { account: { select: { code: true, name: true } } },
            },
          },
        },
        customer: { select: { name: true } },
        vendor: { select: { name: true } },
        department: { select: { name: true } },
        project: { select: { name: true } },
      },
    }),
    prisma.transaction.count({ where }),
  ]);

  return { transactions, total };
}

export async function getTransactionById(id: string) {
  return prisma.transaction.findUnique({
    where: { id },
    include: {
      journalEntries: {
        include: {
          lines: {
            include: { account: { select: { code: true, name: true, type: true } } },
          },
        },
      },
      customer: true,
      vendor: true,
      department: true,
      project: true,
      attachments: true,
      auditLogs: true,
      taxEntries: { include: { taxRate: true } },
    },
  });
}
