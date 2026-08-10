'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

// Audit logger helper
async function writeAuditLog({
  transactionId,
  entityType,
  entityId,
  action,
  userName,
  beforeData,
  afterData,
}: {
  transactionId?: string;
  entityType: string;
  entityId: string;
  action: string;
  userName?: string;
  beforeData?: any;
  afterData?: any;
}) {
  await prisma.auditLog.create({
    data: {
      transactionId,
      entityType,
      entityId,
      action,
      userName: userName || 'System',
      beforeData: beforeData ? JSON.stringify(beforeData) : null,
      afterData: afterData ? JSON.stringify(afterData) : null,
    },
  });
}

// Submit a DRAFT transaction for approval
export async function submitForApproval(transactionId: string, userName?: string) {
  const tx = await prisma.transaction.findUnique({ where: { id: transactionId } });
  if (!tx) return { success: false, error: 'Transaksi tidak ditemukan' };
  if (tx.status !== 'DRAFT') return { success: false, error: 'Hanya transaksi DRAFT yang bisa diajukan' };

  await prisma.transaction.update({
    where: { id: transactionId },
    data: { status: 'SUBMITTED' },
  });

  await writeAuditLog({
    transactionId,
    entityType: 'Transaction',
    entityId: transactionId,
    action: 'SUBMIT',
    userName,
    beforeData: { status: tx.status },
    afterData: { status: 'SUBMITTED' },
  });

  revalidatePath('/transactions');
  revalidatePath(`/transactions/${transactionId}`);
  return { success: true };
}

// Approve a SUBMITTED transaction
export async function approveTransaction(transactionId: string, userName?: string) {
  const tx = await prisma.transaction.findUnique({ where: { id: transactionId } });
  if (!tx) return { success: false, error: 'Transaksi tidak ditemukan' };
  if (tx.status !== 'SUBMITTED') return { success: false, error: 'Hanya transaksi SUBMITTED yang bisa disetujui' };

  await prisma.transaction.update({
    where: { id: transactionId },
    data: { status: 'APPROVED' },
  });

  await writeAuditLog({
    transactionId,
    entityType: 'Transaction',
    entityId: transactionId,
    action: 'APPROVE',
    userName,
    beforeData: { status: 'SUBMITTED' },
    afterData: { status: 'APPROVED' },
  });

  revalidatePath('/transactions');
  revalidatePath(`/transactions/${transactionId}`);
  return { success: true };
}

// Post an APPROVED transaction (finalize to GL)
export async function postTransaction(transactionId: string, userName?: string) {
  const tx = await prisma.transaction.findUnique({ where: { id: transactionId } });
  if (!tx) return { success: false, error: 'Transaksi tidak ditemukan' };
  if (tx.status !== 'APPROVED') return { success: false, error: 'Hanya transaksi APPROVED yang bisa diposting' };

  await prisma.transaction.update({
    where: { id: transactionId },
    data: { status: 'POSTED' },
  });

  await writeAuditLog({
    transactionId,
    entityType: 'Transaction',
    entityId: transactionId,
    action: 'POST',
    userName,
    beforeData: { status: 'APPROVED' },
    afterData: { status: 'POSTED' },
  });

  revalidatePath('/transactions');
  revalidatePath(`/transactions/${transactionId}`);
  revalidatePath('/');
  return { success: true };
}

// Reject a transaction
export async function rejectTransaction(transactionId: string, reason: string, userName?: string) {
  const tx = await prisma.transaction.findUnique({ where: { id: transactionId } });
  if (!tx) return { success: false, error: 'Transaksi tidak ditemukan' };

  await prisma.transaction.update({
    where: { id: transactionId },
    data: { status: 'DRAFT', notes: `[DITOLAK] ${reason}\n${tx.notes || ''}` },
  });

  await writeAuditLog({
    transactionId,
    entityType: 'Transaction',
    entityId: transactionId,
    action: 'REJECT',
    userName,
    beforeData: { status: tx.status },
    afterData: { status: 'DRAFT', rejectionReason: reason },
  });

  revalidatePath('/transactions');
  revalidatePath(`/transactions/${transactionId}`);
  return { success: true };
}

// Get audit logs for a transaction or all logs
export async function getAuditLogs(filters?: {
  transactionId?: string;
  entityType?: string;
  limit?: number;
  offset?: number;
}) {
  const { transactionId, entityType, limit = 50, offset = 0 } = filters || {};
  const where: any = {};
  if (transactionId) where.transactionId = transactionId;
  if (entityType) where.entityType = entityType;

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { logs, total };
}

// Get analytics data
export async function getAnalytics() {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);

  // Revenue by month (current year)
  const allTransactions = await prisma.transaction.findMany({
    where: { status: 'POSTED', date: { gte: startOfYear } },
    select: { date: true, type: true, totalAmount: true },
    orderBy: { date: 'asc' },
  });

  // Group by month
  const monthlyRevenue: Record<string, { revenue: number; expense: number }> = {};
  for (const tx of allTransactions) {
    const monthKey = `${tx.date.getFullYear()}-${String(tx.date.getMonth() + 1).padStart(2, '0')}`;
    if (!monthlyRevenue[monthKey]) monthlyRevenue[monthKey] = { revenue: 0, expense: 0 };
    if (tx.type === 'SALE') monthlyRevenue[monthKey].revenue += tx.totalAmount;
    if (['EXPENSE', 'PURCHASE', 'SALARY'].includes(tx.type)) monthlyRevenue[monthKey].expense += tx.totalAmount;
  }

  // Top expense categories
  const expenseLines = await prisma.journalLine.findMany({
    where: {
      account: { type: 'EXPENSE' },
      journalEntry: { status: 'POSTED', date: { gte: startOfYear } },
      debit: { gt: 0 },
    },
    include: { account: { select: { code: true, name: true, subType: true } } },
    orderBy: { debit: 'desc' },
    take: 100,
  });

  const expenseByAccount: Record<string, { name: string; code: string; total: number }> = {};
  for (const line of expenseLines) {
    const key = line.account.code;
    if (!expenseByAccount[key]) {
      expenseByAccount[key] = { name: line.account.name, code: key, total: 0 };
    }
    expenseByAccount[key].total += line.debit;
  }
  const topExpenses = Object.values(expenseByAccount)
    .sort((a, b) => b.total - a.total)
    .slice(0, 8);

  // Transaction type distribution
  const txTypeCounts = await prisma.transaction.groupBy({
    by: ['type'],
    where: { status: 'POSTED' },
    _count: { id: true },
    _sum: { totalAmount: true },
  });

  // Pending approvals count
  const pendingCount = await prisma.transaction.count({
    where: { status: { in: ['DRAFT', 'SUBMITTED'] } },
  });

  // Cash balance trend (last 6 months)
  const cashAccount = await prisma.account.findUnique({ where: { code: '1101' } });
  const bankAccount = await prisma.account.findUnique({ where: { code: '1111' } });

  return {
    monthlyRevenue,
    topExpenses,
    txTypeCounts,
    pendingCount,
    cashAccountId: cashAccount?.id,
    bankAccountId: bankAccount?.id,
  };
}
