import { getAccounts } from '@/app/actions/account';
import { getBukuBesarAction } from '@/app/actions/report';

export default async function BukuBesarPage({
  searchParams,
}: {
  searchParams: { account?: string; start?: string; end?: string };
}) {
  const allAccounts = await getAccounts({ activeOnly: true });
  const leafAccounts = allAccounts.filter((a) => !a.isParent);

  const selectedCode = searchParams.account || leafAccounts[0]?.code || '';
  const data = selectedCode
    ? await getBukuBesarAction(selectedCode, searchParams.start, searchParams.end).catch(() => null)
    : null;

  const fmt = (v: number) =>
    new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(v || 0);

  const fmtSigned = (v: number) => {
    const abs = fmt(Math.abs(v));
    return v < 0 ? `(${abs})` : abs;
  };

  const typeColor: Record<string, string> = {
    ASSET: '#2298F1',
    LIABILITY: '#D65B4A',
    EQUITY: '#DA932C',
    REVENUE: '#66B92E',
    EXPENSE: '#DB66AE',
  };

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Buku Besar</h1>
        <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
          Riwayat mutasi per akun dengan saldo berjalan (running balance)
        </p>
      </div>

      {/* Filters */}
      <form method="get" style={{ display: 'flex', gap: 10, marginBottom: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 280px' }}>
          <select
            name="account"
            defaultValue={selectedCode}
            style={{ width: '100%', background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '8px 12px', fontSize: 13 }}
          >
            <option value="">— Pilih Akun —</option>
            {Object.entries(
              leafAccounts.reduce<Record<string, typeof leafAccounts>>((g, a) => {
                const key = a.type;
                if (!g[key]) g[key] = [];
                g[key].push(a);
                return g;
              }, {})
            ).map(([type, accs]) => (
              <optgroup key={type} label={type}>
                {accs.map((a) => (
                  <option key={a.id} value={a.code}>
                    {a.code} — {a.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <input type="date" name="start" defaultValue={searchParams.start}
          style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '8px 12px', fontSize: 13 }} />
        <input type="date" name="end" defaultValue={searchParams.end}
          style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '8px 12px', fontSize: 13 }} />
        <button type="submit" style={{ background: '#2298F1', color: 'white', border: 'none', borderRadius: 6, padding: '8px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
          Tampilkan
        </button>
      </form>

      {data && (
        <>
          {/* Account Header Card */}
          <div style={{ background: '#273142', borderRadius: 10, padding: 20, marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, border: `1px solid ${typeColor[data.account.type] || '#4a5568'}` }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 700, color: typeColor[data.account.type] || 'white' }}>
                  {data.account.code}
                </span>
                <span style={{ fontSize: 18, fontWeight: 700, color: 'white' }}>{data.account.name}</span>
                <span style={{ background: 'rgba(255,255,255,0.1)', color: '#9ca3af', padding: '2px 10px', borderRadius: 4, fontSize: 11 }}>
                  {data.account.type}
                </span>
                <span style={{ background: 'rgba(255,255,255,0.05)', color: '#9ca3af', padding: '2px 10px', borderRadius: 4, fontSize: 11 }}>
                  Normal: {data.account.normalBalance}
                </span>
              </div>
              {data.account.subType && (
                <p style={{ color: '#738297', fontSize: 12, margin: '6px 0 0' }}>{data.account.subType}</p>
              )}
            </div>
            <div style={{ display: 'flex', gap: 28 }}>
              <div style={{ textAlign: 'right' }}>
                <p style={{ color: '#738297', fontSize: 11, margin: 0 }}>Saldo Awal</p>
                <p style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 600, margin: '4px 0 0' }}>{fmt(data.openingBalance)}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ color: '#738297', fontSize: 11, margin: 0 }}>Saldo Akhir</p>
                <p style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 700, margin: '4px 0 0', color: data.closingBalance >= 0 ? '#66B92E' : '#D65B4A' }}>
                  {fmtSigned(data.closingBalance)}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ color: '#738297', fontSize: 11, margin: 0 }}>Mutasi</p>
                <p style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 600, margin: '4px 0 0', color: '#DA932C' }}>
                  {data.rows.length} baris
                </p>
              </div>
            </div>
          </div>

          {/* Ledger Table */}
          <div className="projects">
            <table className="projects-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th style={{ width: 110 }}>Tanggal</th>
                  <th style={{ width: 120 }}>Referensi</th>
                  <th>Keterangan</th>
                  <th style={{ textAlign: 'right', width: 140 }}>Debit (Rp)</th>
                  <th style={{ textAlign: 'right', width: 140 }}>Kredit (Rp)</th>
                  <th style={{ textAlign: 'right', width: 160 }}>Saldo Berjalan</th>
                </tr>
              </thead>
              <tbody>
                {/* Opening balance row */}
                <tr style={{ background: 'rgba(255,255,255,0.03)', fontStyle: 'italic' }}>
                  <td colSpan={5}><p style={{ color: '#738297' }}>Saldo Awal</p></td>
                  <td style={{ textAlign: 'right' }}>
                    <p style={{ fontFamily: 'monospace', color: '#738297' }}>{fmt(data.openingBalance)}</p>
                  </td>
                </tr>

                {data.rows.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: '#738297', padding: 32 }}>
                      Tidak ada mutasi pada periode ini
                    </td>
                  </tr>
                )}

                {data.rows.map((row, i) => (
                  <tr key={i}>
                    <td><p>{new Date(row.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: '2-digit' })}</p></td>
                    <td><p style={{ fontFamily: 'monospace', fontSize: 11 }}>{row.reference || '—'}</p></td>
                    <td><p style={{ maxWidth: 340 }}>{row.description}</p></td>
                    <td style={{ textAlign: 'right' }}>
                      <p style={{ fontFamily: 'monospace', color: row.debit > 0 ? '#2298F1' : '#4a5568' }}>
                        {row.debit > 0 ? fmt(row.debit) : '—'}
                      </p>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <p style={{ fontFamily: 'monospace', color: row.credit > 0 ? '#66B92E' : '#4a5568' }}>
                        {row.credit > 0 ? fmt(row.credit) : '—'}
                      </p>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <p style={{ fontFamily: 'monospace', fontWeight: 600, color: row.balance >= 0 ? 'white' : '#D65B4A' }}>
                        {fmtSigned(row.balance)}
                      </p>
                    </td>
                  </tr>
                ))}

                {/* Closing balance */}
                {data.rows.length > 0 && (
                  <tr style={{ background: '#313D4E', borderTop: '2px solid #4a5568' }}>
                    <td colSpan={5} style={{ fontWeight: 700, color: 'white', padding: '12px 22px' }}>
                      Saldo Akhir
                    </td>
                    <td style={{ textAlign: 'right', padding: '12px 22px' }}>
                      <p style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 14, color: data.closingBalance >= 0 ? '#66B92E' : '#D65B4A', margin: 0 }}>
                        {fmtSigned(data.closingBalance)}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {!data && (
        <div style={{ textAlign: 'center', padding: 60, color: '#738297' }}>
          <i className="zmdi zmdi-book" style={{ fontSize: 48, opacity: 0.3, display: 'block', marginBottom: 16 }} />
          <p style={{ fontSize: 16 }}>Pilih akun untuk menampilkan buku besar</p>
        </div>
      )}
    </div>
  );
}
