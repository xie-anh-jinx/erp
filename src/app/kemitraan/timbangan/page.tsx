import { prisma } from '@/lib/prisma';
import { ScaleTicketForm } from '@/components/ScaleTicketForm';

export default async function TimbanganPage() {
  const partners = await prisma.partner.findMany({
    where: { isActive: true },
    select: { id: true, name: true, code: true },
    orderBy: { name: 'asc' },
  });

  const latestPrices = await prisma.tbsPrice.findMany({
    orderBy: { date: 'desc' },
    take: 10, // Get recent ones and we can filter by unique grades
  });

  // Deduplicate grades to only get the latest price per grade
  const uniquePrices = Array.from(new Map(latestPrices.map(p => [p.grade, p])).values());

  // Fallback if empty (for demo purposes)
  if (uniquePrices.length === 0) {
    uniquePrices.push({ grade: 'GRADE_A', price: 2850 } as any);
    uniquePrices.push({ grade: 'GRADE_B', price: 2700 } as any);
  }

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: 'white' }}>Penerimaan Timbangan (Scale Ticket)</h1>
        <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
          Input data berat Tandan Buah Segar (TBS) masuk. Jurnal Persediaan dan Hutang Mitra otomatis dibuat.
        </p>
      </div>

      <ScaleTicketForm partners={partners} latestPrices={uniquePrices} />
    </div>
  );
}
