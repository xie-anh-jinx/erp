import { getGeneralLedgerAction } from '@/app/actions/report';

export default async function LedgerPage({
  searchParams,
}: {
  searchParams: { start?: string; end?: string; account?: string; page?: string };
}) {
  const page = parseInt(searchParams.page || '1');
  const limit = 50;
  const offset = (page - 1) * limit;

  const data = await getGeneralLedgerAction({
    startDate: searchParams.start,
    endDate: searchParams.end,
    accountCode: searchParams.account,
    limit,
    offset,
  });

  const fmt = (v: number) =>
    new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(v || 0);

  const totalPages = Math.ceil(data.total / limit);

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>General Ledger</h1>
        <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
          Semua baris jurnal — {data.total.toLocaleString('id-ID')} entri
        </p>
      </div>

      {/* Filters */}
      <form method="get" style={{ display: 'flex', gap: 10, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <input type="text" name="account" defaultValue={searchParams.account} placeholder="Kode Akun (e.g. 1101)" style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '6px 12px', fontSize: 13, width: 180 }} />
        <input type="date" name="start" defaultValue={searchParams.start} style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '6px 12px', fontSize: 13 }} />
        <input type="date" name="end" defaultValue={searchParams.end} style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '6px 12px', fontSize: 13 }} />
        <button type="submit" style={{ background: '#2298F1', color: 'white', border: 'none', borderRadius: 6, padding: '7px 16px', cursor: 'pointer', fontSize: 13 }}>Filter</button>
        <a href="/ledger" style={{ color: '#738297', fontSize: 12, textDecoration: 'none' }}>Reset</a>
      </form>

      <div className="projects">
        <table className="projects-table" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Referensi</th>
              <th>Akun</th>
              <th>Deskripsi</th>
              <th style={{ textAlign: 'right' }}>Debit (Rp)</th>
              <th style={{ textAlign: 'right' }}>Kredit (Rp)</th>
            </tr>
          </thead>
          <tbody>
            {data.lines.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: '#738297', padding: 32 }}>Tidak ada data</td>
              </tr>
            )}
            {data.lines.map((line: any) => (
              <tr key={line.id}>
                <td><p>{new Date(line.journalEntry.date).toLocaleDateString('id-ID')}</p></td>
                <td><p style={{ fontFamily: 'monospace', fontSize: 11 }}>{line.journalEntry.reference || '—'}</p></td>
                <td>
                  <p style={{ fontFamily: 'monospace', fontSize: 11 }}>{line.account.code}</p>
                  <p style={{ fontSize: 11 }}>{line.account.name}</p>
                </td>
                <td><p style={{ maxWidth: 280 }}>{line.description || line.journalEntry.description}</p></td>
                <td style={{ textAlign: 'right' }}>
                  <p style={{ fontFamily: 'monospace', color: line.debit > 0 ? '#2298F1' : '#4a5568' }}>
                    {line.debit > 0 ? fmt(line.debit) : '—'}
                  </p>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <p style={{ fontFamily: 'monospace', color: line.credit > 0 ? '#66B92E' : '#4a5568' }}>
                    {line.credit > 0 ? fmt(line.credit) : '—'}
                  </p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <a
              key={p}
              href={`/ledger?page=${p}${searchParams.account ? `&account=${searchParams.account}` : ''}${searchParams.start ? `&start=${searchParams.start}` : ''}${searchParams.end ? `&end=${searchParams.end}` : ''}`}
              style={{
                padding: '6px 12px', borderRadius: 4, textDecoration: 'none', fontSize: 13,
                background: p === page ? '#2298F1' : '#313D4E',
                color: 'white',
              }}
            >
              {p}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
