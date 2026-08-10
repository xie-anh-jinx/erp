'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { createTransaction } from '@/lib/accounting/journal-engine';

export async function payPartner(data: {
  partnerId: string;
  amount: number;
  notes: string;
  paymentMethod: 'bank' | 'cash';
}) {
  const partner = await prisma.partner.findUnique({ where: { id: data.partnerId } });
  if (!partner) throw new Error('Mitra tidak ditemukan');

  // Generate unique payment number
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const count = await prisma.partnerPayment.count({ where: { date: { gte: new Date(new Date().setHours(0,0,0,0)) } } });
  const paymentNumber = `PAY-${dateStr}-${String(count + 1).padStart(4, '0')}`;

  // 1. Create Partner Payment Record
  const payment = await prisma.partnerPayment.create({
    data: {
      paymentNumber,
      partnerId: data.partnerId,
      date: new Date(),
      amount: data.amount,
      notes: data.notes,
    },
  });

  // 2. Mark Tickets as PAID (simplification: we just mark all UNPAID as PAID if we pay the exact full balance)
  // Real implementation would allocate the amount to specific tickets.
  // For demo, we just mark all as PAID.
  await prisma.scaleTicket.updateMany({
    where: { partnerId: data.partnerId, status: 'UNPAID' },
    data: { status: 'PAID' },
  });

  // 3. Auto-Journal
  try {
    const tx = await createTransaction({
      date: new Date(),
      type: 'PARTNER_PAYMENT', // Trigger journal
      category: data.paymentMethod, // bank or cash
      reference: paymentNumber,
      description: `Pembayaran TBS ke Mitra ${partner.name}${data.notes ? ' - ' + data.notes : ''}`,
      totalAmount: data.amount,
    });

    // Link transaction to payment
    await prisma.partnerPayment.update({
      where: { id: payment.id },
      data: { transactionId: tx.id },
    });
  } catch (error: any) {
    console.error('Auto-Journal Failed:', error);
  }

  try {
    revalidatePath('/kemitraan/pembayaran');
    revalidatePath('/');
  } catch (e) {
    // Ignore when called from CLI script
  }
  return { success: true };
}
