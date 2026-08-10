import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export default async function PalmDashboard() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Stats
  const todayTickets = await prisma.scaleTicket.aggregate({
    _sum: { netWeight: true, totalAmount: true },
    _count: { id: true },
    where: { date: { gte: today } },
  });

  const todayPayments = await prisma.partnerPayment.aggregate({
    _sum: { amount: true },
    where: { date: { gte: today } },
  });

  const totalUnpaid = await prisma.scaleTicket.aggregate({
    _sum: { totalAmount: true },
    where: { status: 'UNPAID' },
  });

  const fmtW = (v: number) => new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(v || 0) + ' Kg';
  const fmtC = (v: number) => 'Rp ' + new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(v || 0);

  const cards = [
    { title: 'TBS Masuk Hari Ini', value: fmtW(todayTickets._sum.netWeight || 0), icon: 'zmdi-truck', color: 'blue', stat: `${todayTickets._count.id} Truk/Pengiriman` },
    { title: 'Nilai TBS Hari Ini', value: fmtC(todayTickets._sum.totalAmount || 0), icon: 'zmdi-money', color: 'orange', stat: 'Total tagihan baru' },
    { title: 'Pembayaran Hari Ini', value: fmtC(todayPayments._sum.amount || 0), icon: 'zmdi-money-box', color: 'green', stat: 'Uang keluar ke mitra' },
    { title: 'Total Hutang Mitra', value: fmtC(totalUnpaid._sum.totalAmount || 0), icon: 'zmdi-balance-wallet', color: 'red', stat: 'Belum dibayar' },
  ];

  const recentTickets = await prisma.scaleTicket.findMany({
    take: 5,
    orderBy: { date: 'desc' },
    include: { partner: true },
  });

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: 'white' }}>Dashboard Operasional Pabrik</h1>
          <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
            Sistem Manajemen Kemitraan Kelapa Sawit terintegrasi Auto-Journal
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href="/kemitraan/timbangan" style={{ background: '#2298F1', color: 'white', padding: '8px 16px', borderRadius: 6, textDecoration: 'none', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
            <i className="zmdi zmdi-truck" /> Input Timbangan
          </Link>
          <Link href="/kemitraan/pembayaran" style={{ background: '#66B92E', color: 'white', padding: '8px 16px', borderRadius: 6, textDecoration: 'none', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
            <i className="zmdi zmdi-money-box" /> Bayar Mitra
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="card-list">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
          {cards.map((card, i) => (
            <div key={i} className={`card ${card.color}`}>
              <div className="title">{card.title}</div>
              <i className={`zmdi ${card.icon}`} />
              <div className="value" style={{ fontSize: '1.2rem', paddingTop: 8, wordBreak: 'break-all', fontWeight: 700 }}>{card.value}</div>
              <div className="stat" style={{ color: 'rgba(255,255,255,0.7)' }}>{card.stat}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Timbangan Terbaru */}
      <div className="projects" style={{ marginBottom: 24 }}>
        <div className="projects-inner">
          <header className="projects-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="title" style={{ fontSize: 16 }}>Timbangan Masuk Terbaru</span>
            <Link href="/kemitraan/timbangan" style={{ color: '#2298F1', textDecoration: 'none', fontSize: 12 }}>Lihat Semua →</Link>
          </header>
          <table className="projects-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>No Tiket</th>
                <th>Mitra</th>
                <th>Nopol</th>
                <th>Grade</th>
                <th style={{ textAlign: 'right' }}>Netto (Kg)</th>
                <th style={{ textAlign: 'right' }}>Total (Rp)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentTickets.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: '#738297', padding: 32 }}>Belum ada data timbangan.</td></tr>
              ) : (
                recentTickets.map(t => (
                  <tr key={t.id}>
                    <td><p style={{ fontFamily: 'monospace' }}>{t.ticketNumber}</p></td>
                    <td>
                      <p>{t.partner.name}</p>
                      <p style={{ fontSize: 11, color: '#738297' }}>{t.partner.code}</p>
                    </td>
                    <td><p>{t.vehicleNumber}</p></td>
                    <td><p>{t.grade.replace('GRADE_', 'Grade ')}</p></td>
                    <td style={{ textAlign: 'right' }}><p style={{ fontWeight: 600 }}>{t.netWeight}</p></td>
                    <td style={{ textAlign: 'right' }}><p>{new Intl.NumberFormat('id-ID').format(t.totalAmount)}</p></td>
                    <td className="status">
                      <span className={`status-text ${t.status === 'PAID' ? 'status-green' : 'status-orange'}`}>{t.status}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
