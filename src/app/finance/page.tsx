import { getDashboardSummaryAction } from '@/app/actions/report';
import { DashboardCharts } from '@/components/DashboardCharts';
import Link from 'next/link';

export default async function Dashboard() {
  const summary = await getDashboardSummaryAction().catch(() => null);

  const fmt = (v: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(v || 0);

  const cards = [
    { title: 'Total Kas & Bank', value: fmt(summary?.totalCash || 0), icon: 'zmdi-money', color: 'blue', stat: 'Saldo saat ini' },
    { title: 'Pendapatan Bulan Ini', value: fmt(summary?.totalRevenue || 0), icon: 'zmdi-trending-up', color: 'green', stat: 'Bulan berjalan' },
    { title: 'Pengeluaran Bulan Ini', value: fmt(summary?.totalExpenses || 0), icon: 'zmdi-trending-down', color: 'orange', stat: 'Bulan berjalan' },
    { title: 'Profit Bulan Ini', value: fmt(summary?.netIncome || 0), icon: 'zmdi-chart', color: (summary?.netIncome || 0) >= 0 ? 'green' : 'red', stat: 'Laba bersih' },
    { title: 'Piutang Usaha', value: fmt(summary?.totalAR || 0), icon: 'zmdi-arrow-right-top', color: 'blue', stat: 'Belum dibayar' },
    { title: 'Hutang Usaha', value: fmt(summary?.totalAP || 0), icon: 'zmdi-arrow-left-bottom', color: 'red', stat: 'Harus dibayar' },
    { title: 'Total Aset', value: fmt(summary?.totalAssets || 0), icon: 'zmdi-widgets', color: 'blue', stat: 'Keseluruhan aset' },
    { title: 'Total Kewajiban', value: fmt(summary?.totalLiabilities || 0), icon: 'zmdi-balance', color: 'orange', stat: 'Keseluruhan kewajiban' },
  ];

  const recentTx = summary?.recentTransactions || [];
  const typeLabel: Record<string, string> = {
    SALE: 'Penjualan', PURCHASE: 'Pembelian', EXPENSE: 'Pengeluaran',
    SALARY: 'Gaji', TRANSFER_CASH_TO_BANK: 'Transfer', TRANSFER_BANK_TO_CASH: 'Transfer',
    DEPRECIATION: 'Penyusutan', RECEIVE_PAYMENT: 'Terima Bayar', PAY_PAYABLE: 'Bayar Hutang',
  };

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: 'white' }}>Dashboard Keuangan</h1>
        <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
          Ringkasan keuangan perusahaan — real-time dari jurnal transaksi
        </p>
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        <Link href="/transactions/new" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#2298F1', color: 'white', padding: '8px 16px', borderRadius: 6, textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>
          <i className="zmdi zmdi-plus" /> Transaksi Baru
        </Link>
        <Link href="/reports/balance-sheet" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#313D4E', color: 'white', padding: '8px 16px', borderRadius: 6, textDecoration: 'none', fontSize: 13 }}>
          <i className="zmdi zmdi-chart" /> Neraca
        </Link>
        <Link href="/reports/income-statement" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#313D4E', color: 'white', padding: '8px 16px', borderRadius: 6, textDecoration: 'none', fontSize: 13 }}>
          <i className="zmdi zmdi-trending-up" /> Laba Rugi
        </Link>
        <Link href="/reports/trial-balance" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#313D4E', color: 'white', padding: '8px 16px', borderRadius: 6, textDecoration: 'none', fontSize: 13 }}>
          <i className="zmdi zmdi-equalizer" /> Neraca Saldo
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="card-list">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
          {cards.map((card, i) => (
            <div key={i} className={`card ${card.color}`}>
              <div className="title">{card.title}</div>
              <i className={`zmdi ${card.icon}`} />
              <div className="value" style={{ fontSize: '1.1rem', paddingTop: 8, wordBreak: 'break-all' }}>{card.value}</div>
              <div className="stat">{card.stat}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="projects" style={{ marginBottom: 24 }}>
        <div className="projects-inner">
          <header className="projects-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span className="title" style={{ fontSize: 16 }}>Transaksi Terbaru</span>
              <span className="count" style={{ marginLeft: 8, fontSize: 13 }}>| {recentTx.length} transaksi</span>
            </div>
            <Link href="/transactions" style={{ color: '#2298F1', textDecoration: 'none', fontSize: 12 }}>
              Lihat Semua →
            </Link>
          </header>
          <table className="projects-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Referensi</th>
                <th>Deskripsi</th>
                <th>Jenis</th>
                <th>Jumlah</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentTx.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: '#738297', padding: 32 }}>
                    Belum ada transaksi. <Link href="/transactions/new" style={{ color: '#2298F1' }}>Tambah sekarang</Link>
                  </td>
                </tr>
              )}
              {recentTx.map((tx: any) => (
                <tr key={tx.id}>
                  <td><p>{new Date(tx.date).toLocaleDateString('id-ID')}</p></td>
                  <td><p style={{ fontFamily: 'monospace', fontSize: 11 }}>{tx.reference || '—'}</p></td>
                  <td><p>{tx.description}</p></td>
                  <td><p>{typeLabel[tx.type] || tx.type}</p></td>
                  <td><p style={{ fontWeight: 600 }}>
                    {new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(tx.totalAmount)}
                  </p></td>
                  <td className="status">
                    <span className={`status-text status-${tx.status === 'POSTED' ? 'blue' : tx.status === 'DRAFT' ? 'orange' : 'green'}`}>
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts */}
      <DashboardCharts monthlyData={summary?.monthlyRevenue || []} />
    </div>
  );
}
