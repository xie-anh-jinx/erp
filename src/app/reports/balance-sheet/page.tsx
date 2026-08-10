import { getBalanceSheetAction } from '@/app/actions/report';

export default async function BalanceSheetPage() {
  const data = await getBalanceSheetAction();

  const fmt = (v: number) =>
    new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(v || 0);

  const Section = ({ title, items, total, color }: { title: string; items: any[]; total: number; color: string }) => (
    <div style={{ marginBottom: 24 }}>
      <div style={{ background: color, padding: '10px 16px', borderRadius: '6px 6px 0 0', fontWeight: 700, fontSize: 13, letterSpacing: '0.5px' }}>
        {title}
      </div>
      <table className="projects-table" style={{ width: '100%', borderRadius: '0 0 6px 6px', overflow: 'hidden' }}>
        <tbody>
          {items.filter(a => Math.abs(a.balance) > 0).map((acc) => (
            <tr key={acc.id}>
              <td style={{ width: 80 }}><p style={{ fontFamily: 'monospace', fontSize: 12 }}>{acc.code}</p></td>
              <td><p>{acc.name}</p></td>
              <td style={{ textAlign: 'right' }}><p style={{ fontFamily: 'monospace', fontWeight: 500 }}>{fmt(Math.abs(acc.balance))}</p></td>
            </tr>
          ))}
          <tr style={{ background: '#1b2431', borderTop: '1px solid #4a5568' }}>
            <td colSpan={2} style={{ fontWeight: 700, color: 'white', padding: '10px 22px' }}>Total {title}</td>
            <td style={{ textAlign: 'right', fontWeight: 700, padding: '10px 22px', fontFamily: 'monospace', color: 'white' }}>{fmt(Math.abs(total))}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Neraca (Balance Sheet)</h1>
          <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>Posisi keuangan per {new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
        </div>
        <span style={{ padding: '6px 14px', borderRadius: 6, fontSize: 12, fontWeight: 600, background: data.isBalanced ? '#66B92E' : '#D65B4A' }}>
          {data.isBalanced ? '✓ Balance' : '⚠ Tidak Balance'}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div>
          <Section title="ASET" items={data.assets} total={data.totalAssets} color="#1a4a7a" />
        </div>
        <div>
          <Section title="KEWAJIBAN" items={data.liabilities} total={data.totalLiabilities} color="#7a1a1a" />
          <Section title="EKUITAS" items={data.equity} total={data.totalEquity} color="#1a4a2a" />

          {/* Net Income */}
          <div style={{ background: '#313D4E', borderRadius: 6, padding: 16, marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ color: '#738297', fontSize: 13 }}>Laba Bersih Tahun Berjalan</span>
              <span style={{ fontFamily: 'monospace', fontWeight: 600, color: data.netIncome >= 0 ? '#66B92E' : '#D65B4A' }}>{fmt(data.netIncome)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #4a5568', paddingTop: 8 }}>
              <span style={{ fontWeight: 700, color: 'white' }}>Total Kewajiban + Ekuitas</span>
              <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'white' }}>{fmt(data.totalLiabEquity)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Balance check */}
      <div style={{ background: data.isBalanced ? 'rgba(102,185,46,0.1)' : 'rgba(214,91,74,0.1)', border: `1px solid ${data.isBalanced ? '#66B92E' : '#D65B4A'}`, borderRadius: 8, padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: data.isBalanced ? '#66B92E' : '#D65B4A', fontWeight: 600 }}>
          {data.isBalanced ? '✓ Neraca Balance: Aset = Kewajiban + Ekuitas' : '⚠ Neraca tidak balance!'}
        </span>
        <div style={{ display: 'flex', gap: 32 }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ color: '#738297', fontSize: 11, margin: 0 }}>Total Aset</p>
            <p style={{ fontFamily: 'monospace', fontWeight: 700, margin: 0 }}>{fmt(data.totalAssets)}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ color: '#738297', fontSize: 11, margin: 0 }}>Total Kwj + Ekuitas</p>
            <p style={{ fontFamily: 'monospace', fontWeight: 700, margin: 0 }}>{fmt(data.totalLiabEquity)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
