'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { createTransaction } from '@/lib/accounting/journal-engine';

export async function createScaleTicket(data: {
  partnerId: string;
  vehicleNumber: string;
  driverName: string;
  grossWeight: number;
  tareWeight: number;
  grade: string;
  pricePerKg: number;
}) {
  const netWeight = data.grossWeight - data.tareWeight;
  const totalAmount = netWeight * data.pricePerKg;

  // Generate unique ticket number
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const count = await prisma.scaleTicket.count({ where: { date: { gte: new Date(new Date().setHours(0,0,0,0)) } } });
  const ticketNumber = `TBS-${dateStr}-${String(count + 1).padStart(4, '0')}`;

  // 1. Simpan Tiket Timbangan
  const ticket = await prisma.scaleTicket.create({
    data: {
      ticketNumber,
      partnerId: data.partnerId,
      date: new Date(),
      vehicleNumber: data.vehicleNumber,
      driverName: data.driverName,
      grossWeight: data.grossWeight,
      tareWeight: data.tareWeight,
      netWeight,
      grade: data.grade,
      pricePerKg: data.pricePerKg,
      totalAmount,
      status: 'UNPAID',
    },
    include: { partner: true },
  });

  // 2. Auto-Journal via FIMS Engine
  try {
    const tx = await createTransaction({
      date: new Date(),
      type: 'SCALE_TICKET', // Type khusus untuk trigger journal TBS
      reference: ticketNumber,
      description: `Penerimaan TBS ${ticket.partner.name} - ${netWeight}Kg (${data.grade.replace('GRADE_', 'Grade ')})`,
      totalAmount,
    });

    // Link transaction to ticket
    await prisma.scaleTicket.update({
      where: { id: ticket.id },
      data: { transactionId: tx.id },
    });
  } catch (error: any) {
    console.error('Auto-Journal Failed:', error);
    // In production, you might want to rollback the ticket creation or queue for retry
  }

  try {
    revalidatePath('/kemitraan/timbangan');
    revalidatePath('/');
  } catch (e) {
    // Ignore when called from CLI script
  }
  return { success: true, ticketId: ticket.id };
}
