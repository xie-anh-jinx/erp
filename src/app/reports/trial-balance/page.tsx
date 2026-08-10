import { getTrialBalanceAction } from '@/app/actions/report';

export default async function TrialBalancePage() {
  const data = await getTrialBalanceAction();

  const fmt = (v: number) =>
    new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(v || 0);

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Neraca Saldo</h1>
          <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>Trial Balance — semua akun yang memiliki aktivitas</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span style={{ padding: '6px 14px', borderRadius: 6, fontSize: 12, fontWeight: 600, background: data.isBalanced ? '#66B92E' : '#D65B4A' }}>
            {data.isBalanced ? '✓ Balance' : '⚠ Tidak Balance'}
          </span>
        </div>
      </div>

      {!data.isBalanced && (
        <div style={{ background: 'rgba(214,91,74,0.15)', border: '1px solid #D65B4A', borderRadius: 8, padding: 16, marginBottom: 16 }}>
          <p style={{ color: '#D65B4A', margin: 0, fontWeight: 600 }}>⚠ Neraca tidak balance! Selisih: Rp {fmt(Math.abs(data.grandTotalDebit - data.grandTotalCredit))}</p>
          <p style={{ color: '#738297', margin: '4px 0 0', fontSize: 12 }}>Ada kemungkinan jurnal yang salah. Periksa General Ledger.</p>
        </div>
      )}

      <div className="projects" style={{ marginBottom: 0 }}>
        <table className="projects-table" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th style={{ width: 80 }}>Kode</th>
              <th>Nama Akun</th>
              <th>Tipe</th>
              <th style={{ textAlign: 'right' }}>Debit (Rp)</th>
              <th style={{ textAlign: 'right' }}>Kredit (Rp)</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.filter(r => r.hasActivity).map((row) => (
              <tr key={row.id}>
                <td><p style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.code}</p></td>
                <td><p>{row.name}</p></td>
                <td><p style={{ color: '#738297', fontSize: 11 }}>{row.type}</p></td>
                <td style={{ textAlign: 'right' }}>
                  <p style={{ fontFamily: 'monospace' }}>{row.netDebit > 0 ? fmt(row.netDebit) : '—'}</p>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <p style={{ fontFamily: 'monospace' }}>{row.netCredit > 0 ? fmt(row.netCredit) : '—'}</p>
                </td>
              </tr>
            ))}
            {/* Grand Total */}
            <tr style={{ borderTop: '2px solid #4a5568', background: '#313D4E' }}>
              <td colSpan={3} style={{ fontWeight: 700, color: 'white', padding: '12px 22px' }}>TOTAL</td>
              <td style={{ textAlign: 'right', fontWeight: 700, padding: '12px 22px', fontFamily: 'monospace' }}>
                {fmt(data.grandTotalDebit)}
              </td>
              <td style={{ textAlign: 'right', fontWeight: 700, padding: '12px 22px', fontFamily: 'monospace' }}>
                {fmt(data.grandTotalCredit)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
