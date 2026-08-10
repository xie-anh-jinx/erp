'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function addAttachment(transactionId: string, formData: FormData) {
  const file = formData.get('file') as File;
  if (!file) return { success: false, error: 'No file provided' };

  // In a real app, you would upload this to S3/Cloud Storage.
  // For this prototype, we'll just store the metadata.
  const fileName = file.name;
  const fileType = file.type;
  const fileSize = file.size;

  await prisma.attachment.create({
    data: {
      transactionId,
      fileName,
      fileType,
      fileSize,
      filePath: '/uploads/mock-' + fileName, // mock URL
    },
  });

  revalidatePath(`/transactions/${transactionId}`);
  return { success: true };
}

export async function deleteAttachment(attachmentId: string, transactionId: string) {
  await prisma.attachment.delete({
    where: { id: attachmentId },
  });

  revalidatePath(`/transactions/${transactionId}`);
  return { success: true };
}
