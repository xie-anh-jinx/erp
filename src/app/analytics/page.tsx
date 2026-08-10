import { getAnalytics } from '@/app/actions/workflow';
import { AnalyticsCharts } from '@/components/AnalyticsCharts';

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  const data = await getAnalytics();

  const fmt = (v: number) =>
    new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(v || 0);

  const typeLabel: Record<string, { label: string; color: string }> = {
    SALE: { label: 'Penjualan', color: '#66B92E' },
    PURCHASE: { label: 'Pembelian', color: '#DA932C' },
    EXPENSE: { label: 'Pengeluaran', color: '#D65B4A' },
    SALARY: { label: 'Gaji', color: '#2298F1' },
    TRANSFER_CASH_TO_BANK: { label: 'Transfer K→B', color: '#8185D6' },
    TRANSFER_BANK_TO_CASH: { label: 'Transfer B→K', color: '#8185D6' },
    DEPRECIATION: { label: 'Penyusutan', color: '#738297' },
    RECEIVE_PAYMENT: { label: 'Terima Bayar', color: '#66B92E' },
    PAY_PAYABLE: { label: 'Bayar Hutang', color: '#D65B4A' },
  };

  // Sort monthly data
  const monthlyEntries = Object.entries(data.monthlyRevenue).sort(([a], [b]) => a.localeCompare(b));
  const totalRevenue = monthlyEntries.reduce((s, [, v]) => s + v.revenue, 0);
  const totalExpense = monthlyEntries.reduce((s, [, v]) => s + v.expense, 0);
  const totalProfit = totalRevenue - totalExpense;

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Analitik Keuangan</h1>
        <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
          Insight mendalam dari data transaksi tahun {new Date().getFullYear()}
        </p>
      </div>

      {/* Top KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14, marginBottom: 28 }}>
        {[
          { label: 'Total Pendapatan YTD', value: totalRevenue, color: '#66B92E', icon: 'zmdi-trending-up' },
          { label: 'Total Pengeluaran YTD', value: totalExpense, color: '#D65B4A', icon: 'zmdi-trending-down' },
          { label: 'Profit YTD', value: totalProfit, color: totalProfit >= 0 ? '#66B92E' : '#D65B4A', icon: 'zmdi-chart' },
          { label: 'Margin Laba', value: totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0, color: '#2298F1', icon: 'zmdi-percent', isPercent: true },
          { label: 'Pending Approval', value: data.pendingCount, color: '#DA932C', icon: 'zmdi-time', isCount: true },
        ].map((card, i) => (
          <div key={i} style={{ background: '#273142', borderRadius: 8, padding: 18, border: '1px solid rgba(255,255,255,0.06)', borderTop: `3px solid ${card.color}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <p style={{ color: '#738297', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>{card.label}</p>
              <i className={`zmdi ${card.icon}`} style={{ fontSize: 18, color: card.color, opacity: 0.7 }} />
            </div>
            <p style={{ fontFamily: 'monospace', fontSize: 20, fontWeight: 700, margin: '8px 0 0', color: card.color }}>
              {(card as any).isPercent ? `${card.value.toFixed(1)}%` : (card as any).isCount ? card.value.toString() : `Rp ${fmt(card.value)}`}
            </p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <AnalyticsCharts
        monthlyData={monthlyEntries.map(([month, val]) => ({
          month: month.slice(5) + '/' + month.slice(2, 4),
          revenue: val.revenue,
          expense: val.expense,
        }))}
        topExpenses={data.topExpenses}
        txTypeCounts={data.txTypeCounts}
      />

      {/* Top Expenses Table */}
      <div style={{ marginTop: 28 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <i className="zmdi zmdi-trending-down" style={{ color: '#D65B4A' }} /> Pengeluaran Terbesar (YTD)
        </h2>
        <div className="projects">
          <table className="projects-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>#</th>
                <th style={{ width: 80 }}>Kode</th>
                <th>Nama Akun</th>
                <th style={{ textAlign: 'right' }}>Total (Rp)</th>
                <th style={{ width: 200 }}>Proporsi</th>
              </tr>
            </thead>
            <tbody>
              {data.topExpenses.map((exp, i) => {
                const pct = totalExpense > 0 ? (exp.total / totalExpense) * 100 : 0;
                return (
                  <tr key={exp.code}>
                    <td><p style={{ color: '#738297', fontWeight: 600 }}>{i + 1}</p></td>
                    <td><p style={{ fontFamily: 'monospace', fontSize: 11 }}>{exp.code}</p></td>
                    <td><p>{exp.name}</p></td>
                    <td style={{ textAlign: 'right' }}>
                      <p style={{ fontFamily: 'monospace', fontWeight: 600, color: '#D65B4A' }}>{fmt(exp.total)}</p>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, background: '#1b2431', borderRadius: 4, height: 6 }}>
                          <div style={{ width: `${Math.min(pct, 100)}%`, background: '#D65B4A', height: 6, borderRadius: 4 }} />
                        </div>
                        <span style={{ fontSize: 11, color: '#738297', minWidth: 36 }}>{pct.toFixed(1)}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Type Breakdown */}
      <div style={{ marginTop: 28 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <i className="zmdi zmdi-view-list" style={{ color: '#2298F1' }} /> Distribusi Jenis Transaksi
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
          {data.txTypeCounts.map((t: any) => {
            const cfg = typeLabel[t.type] || { label: t.type, color: '#738297' };
            return (
              <div key={t.type} style={{ background: '#273142', borderRadius: 8, padding: 16, border: '1px solid rgba(255,255,255,0.05)', borderLeft: `3px solid ${cfg.color}` }}>
                <p style={{ color: '#738297', fontSize: 11, textTransform: 'uppercase', margin: 0 }}>{cfg.label}</p>
                <p style={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 700, margin: '6px 0 2px', color: cfg.color }}>{t._count.id}</p>
                <p style={{ fontSize: 11, color: '#738297', margin: 0 }}>Rp {fmt(t._sum.totalAmount || 0)}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
