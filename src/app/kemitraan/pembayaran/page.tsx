import { prisma } from '@/lib/prisma';
import { PartnerPaymentForm } from '@/components/PartnerPaymentForm';

export default async function PembayaranMitraPage() {
  // Aggregate unpaid scale tickets per partner
  const unpaidTickets = await prisma.scaleTicket.groupBy({
    by: ['partnerId'],
    _sum: { totalAmount: true },
    where: { status: 'UNPAID' },
  });

  const partnerIds = unpaidTickets.map(t => t.partnerId);
  const partners = await prisma.partner.findMany({
    where: { id: { in: partnerIds } },
  });

  // Recent payments
  const recentPayments = await prisma.partnerPayment.findMany({
    take: 10,
    orderBy: { date: 'desc' },
    include: { partner: true },
  });

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: 'white' }}>Pembayaran Mitra Kemitraan</h1>
        <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
          Penyelesaian tagihan TBS. Jurnal otomatis dibuat (Dr. Hutang Mitra, Cr. Kas/Bank).
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Kolom Tagihan */}
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Tagihan Belum Dibayar</h2>
          <div className="projects">
            <table className="projects-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Mitra</th>
                  <th style={{ textAlign: 'right' }}>Total Tagihan (Rp)</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {unpaidTickets.length === 0 ? (
                  <tr><td colSpan={3} style={{ textAlign: 'center', color: '#738297', padding: 24 }}>Tidak ada tagihan tertunggak.</td></tr>
                ) : (
                  unpaidTickets.map(t => {
                    const partner = partners.find(p => p.id === t.partnerId);
                    if (!partner) return null;
                    return (
                      <tr key={partner.id}>
                        <td>
                          <p style={{ fontWeight: 600 }}>{partner.name}</p>
                          <p style={{ fontSize: 11, color: '#738297' }}>{partner.code}</p>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <p style={{ fontWeight: 700, color: '#DA932C' }}>
                            {new Intl.NumberFormat('id-ID').format(t._sum.totalAmount || 0)}
                          </p>
                        </td>
                        <td>
                          <PartnerPaymentForm partnerId={partner.id} partnerName={partner.name} unpaidAmount={t._sum.totalAmount || 0} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Kolom Riwayat */}
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Riwayat Pembayaran Terbaru</h2>
          <div className="projects">
            <table className="projects-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Tgl</th>
                  <th>No Pembayaran</th>
                  <th>Mitra</th>
                  <th style={{ textAlign: 'right' }}>Jumlah (Rp)</th>
                </tr>
              </thead>
              <tbody>
                {recentPayments.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: '#738297', padding: 24 }}>Belum ada riwayat.</td></tr>
                ) : (
                  recentPayments.map(p => (
                    <tr key={p.id}>
                      <td><p style={{ fontSize: 11 }}>{new Date(p.date).toLocaleDateString('id-ID')}</p></td>
                      <td><p style={{ fontFamily: 'monospace', fontSize: 12 }}>{p.paymentNumber}</p></td>
                      <td><p style={{ fontWeight: 600 }}>{p.partner.name}</p></td>
                      <td style={{ textAlign: 'right' }}>
                        <p style={{ fontWeight: 600, color: '#66B92E' }}>
                          {new Intl.NumberFormat('id-ID').format(p.amount)}
                        </p>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
