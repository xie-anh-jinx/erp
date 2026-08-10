import { getIncomeStatementAction } from '@/app/actions/report';

export default async function IncomeStatementPage({
  searchParams,
}: {
  searchParams: { start?: string; end?: string };
}) {
  const data = await getIncomeStatementAction(searchParams.start, searchParams.end);

  const fmt = (v: number) =>
    new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(v || 0);

  const AccountRow = ({ acc }: { acc: any }) => (
    <tr>
      <td style={{ paddingLeft: 32 }}><p style={{ fontFamily: 'monospace', fontSize: 12 }}>{acc.code}</p></td>
      <td><p>{acc.name}</p></td>
      <td style={{ textAlign: 'right' }}><p style={{ fontFamily: 'monospace' }}>{fmt(acc.balance)}</p></td>
    </tr>
  );

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Laporan Laba Rugi</h1>
        <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>Income Statement — otomatis dari jurnal transaksi</p>
      </div>

      {/* Period Filter */}
      <form method="get" style={{ display: 'flex', gap: 10, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <label style={{ color: '#738297', fontSize: 13 }}>Dari:</label>
        <input type="date" name="start" defaultValue={searchParams.start} style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '6px 12px', fontSize: 13 }} />
        <label style={{ color: '#738297', fontSize: 13 }}>Sampai:</label>
        <input type="date" name="end" defaultValue={searchParams.end} style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '6px 12px', fontSize: 13 }} />
        <button type="submit" style={{ background: '#2298F1', color: 'white', border: 'none', borderRadius: 6, padding: '7px 16px', cursor: 'pointer', fontSize: 13 }}>Filter</button>
        <a href="/reports/income-statement" style={{ color: '#738297', fontSize: 12, textDecoration: 'none' }}>Reset</a>
      </form>

      <div className="projects">
        <table className="projects-table" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th style={{ width: 80 }}>Kode</th>
              <th>Nama Akun</th>
              <th style={{ textAlign: 'right' }}>Jumlah (Rp)</th>
            </tr>
          </thead>
          <tbody>
            {/* Pendapatan */}
            <tr style={{ background: '#1a4a2a' }}>
              <td colSpan={2} style={{ fontWeight: 700, color: '#66B92E', padding: '10px 22px' }}>PENDAPATAN</td>
              <td />
            </tr>
            {data.revenues.map((acc: any) => <AccountRow key={acc.id} acc={acc} />)}
            <tr style={{ background: '#1b2431', borderTop: '1px solid #66B92E' }}>
              <td colSpan={2} style={{ fontWeight: 700, padding: '10px 22px', paddingLeft: 32 }}>Total Pendapatan</td>
              <td style={{ textAlign: 'right', fontWeight: 700, padding: '10px 22px', fontFamily: 'monospace', color: '#66B92E' }}>{fmt(data.totalRevenue)}</td>
            </tr>

            {/* HPP */}
            {data.cogs.length > 0 && <>
              <tr style={{ background: '#3a1a1a' }}>
                <td colSpan={2} style={{ fontWeight: 700, color: '#DA932C', padding: '10px 22px' }}>HARGA POKOK PENJUALAN</td>
                <td />
              </tr>
              {data.cogs.map((acc: any) => <AccountRow key={acc.id} acc={acc} />)}
              <tr style={{ background: '#1b2431' }}>
                <td colSpan={2} style={{ fontWeight: 700, padding: '10px 22px', paddingLeft: 32 }}>Total HPP</td>
                <td style={{ textAlign: 'right', fontWeight: 700, padding: '10px 22px', fontFamily: 'monospace', color: '#DA932C' }}>({fmt(data.totalCogs)})</td>
              </tr>
              <tr style={{ background: '#313D4E', borderTop: '2px solid #4a5568' }}>
                <td colSpan={2} style={{ fontWeight: 700, color: 'white', padding: '10px 22px' }}>LABA KOTOR</td>
                <td style={{ textAlign: 'right', fontWeight: 700, padding: '10px 22px', fontFamily: 'monospace', color: data.grossProfit >= 0 ? '#66B92E' : '#D65B4A' }}>{fmt(data.grossProfit)}</td>
              </tr>
            </>}

            {/* Beban Operasional */}
            <tr style={{ background: '#3a1a1a' }}>
              <td colSpan={2} style={{ fontWeight: 700, color: '#D65B4A', padding: '10px 22px' }}>BEBAN OPERASIONAL</td>
              <td />
            </tr>
            {data.expenses.map((acc: any) => <AccountRow key={acc.id} acc={acc} />)}
            <tr style={{ background: '#1b2431', borderTop: '1px solid #D65B4A' }}>
              <td colSpan={2} style={{ fontWeight: 700, padding: '10px 22px', paddingLeft: 32 }}>Total Beban Operasional</td>
              <td style={{ textAlign: 'right', fontWeight: 700, padding: '10px 22px', fontFamily: 'monospace', color: '#D65B4A' }}>({fmt(data.totalExpenses)})</td>
            </tr>

            {/* Net Income */}
            <tr style={{ background: data.netIncome >= 0 ? '#1a3a1a' : '#3a1a1a', borderTop: '2px solid #4a5568' }}>
              <td colSpan={2} style={{ fontWeight: 700, fontSize: 15, color: 'white', padding: '14px 22px' }}>LABA BERSIH</td>
              <td style={{ textAlign: 'right', fontWeight: 700, fontSize: 15, padding: '14px 22px', fontFamily: 'monospace', color: data.netIncome >= 0 ? '#66B92E' : '#D65B4A' }}>
                {data.netIncome >= 0 ? fmt(data.netIncome) : `(${fmt(Math.abs(data.netIncome))})`}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
