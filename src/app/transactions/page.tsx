import { getTransactions } from '@/app/actions/transaction';
import Link from 'next/link';

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: { type?: string; search?: string; page?: string };
}) {
  const page = parseInt(searchParams.page || '1');
  const limit = 25;
  const offset = (page - 1) * limit;

  const data = await getTransactions({
    type: searchParams.type,
    search: searchParams.search,
    limit,
    offset,
  });

  const fmt = (v: number) =>
    new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(v || 0);

  const typeLabel: Record<string, { label: string; color: string }> = {
    SALE: { label: 'Penjualan', color: 'status-green' },
    PURCHASE: { label: 'Pembelian', color: 'status-orange' },
    EXPENSE: { label: 'Pengeluaran', color: 'status-red' },
    SALARY: { label: 'Gaji', color: 'status-blue' },
    TRANSFER_CASH_TO_BANK: { label: 'Transfer K→B', color: 'status-blue' },
    TRANSFER_BANK_TO_CASH: { label: 'Transfer B→K', color: 'status-blue' },
    DEPRECIATION: { label: 'Penyusutan', color: 'status-orange' },
    RECEIVE_PAYMENT: { label: 'Terima Bayar', color: 'status-green' },
    PAY_PAYABLE: { label: 'Bayar Hutang', color: 'status-orange' },
  };

  const totalPages = Math.ceil(data.total / limit);

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Daftar Transaksi</h1>
          <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
            {data.total.toLocaleString('id-ID')} total transaksi
          </p>
        </div>
        <Link href="/transactions/new" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#2298F1', color: 'white', padding: '9px 18px', borderRadius: 6, textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>
          <i className="zmdi zmdi-plus" /> Transaksi Baru
        </Link>
      </div>

      {/* Filters */}
      <form method="get" style={{ display: 'flex', gap: 10, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <input type="text" name="search" defaultValue={searchParams.search} placeholder="Cari deskripsi / referensi..." style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '7px 12px', fontSize: 13, width: 260 }} />
        <select name="type" defaultValue={searchParams.type} style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '7px 12px', fontSize: 13 }}>
          <option value="">Semua Jenis</option>
          <option value="SALE">Penjualan</option>
          <option value="PURCHASE">Pembelian</option>
          <option value="EXPENSE">Pengeluaran</option>
          <option value="SALARY">Gaji</option>
          <option value="TRANSFER_CASH_TO_BANK">Transfer Kas → Bank</option>
          <option value="TRANSFER_BANK_TO_CASH">Transfer Bank → Kas</option>
          <option value="DEPRECIATION">Penyusutan</option>
        </select>
        <button type="submit" style={{ background: '#2298F1', color: 'white', border: 'none', borderRadius: 6, padding: '7px 16px', cursor: 'pointer', fontSize: 13 }}>Filter</button>
        <a href="/transactions" style={{ color: '#738297', fontSize: 12, textDecoration: 'none' }}>Reset</a>
      </form>

      <div className="projects">
        <table className="projects-table" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Referensi</th>
              <th>Deskripsi</th>
              <th>Jenis</th>
              <th style={{ textAlign: 'right' }}>Jumlah (Rp)</th>
              <th>Status</th>
              <th>Jurnal</th>
            </tr>
          </thead>
          <tbody>
            {data.transactions.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', color: '#738297', padding: 32 }}>
                  Belum ada transaksi. <Link href="/transactions/new" style={{ color: '#2298F1' }}>Tambah sekarang</Link>
                </td>
              </tr>
            )}
            {data.transactions.map((tx: any) => {
              const type = typeLabel[tx.type] || { label: tx.type, color: 'status-blue' };
              const totalLines = tx.journalEntries?.reduce((s: number, je: any) => s + je.lines.length, 0) || 0;
              return (
                <tr key={tx.id}>
                  <td><p>{new Date(tx.date).toLocaleDateString('id-ID')}</p></td>
                  <td><p style={{ fontFamily: 'monospace', fontSize: 11 }}>{tx.reference || '—'}</p></td>
                  <td>
                    <p>{tx.description}</p>
                    {tx.customer && <p style={{ color: '#738297', fontSize: 11 }}>{tx.customer.name}</p>}
                    {tx.vendor && <p style={{ color: '#738297', fontSize: 11 }}>{tx.vendor.name}</p>}
                  </td>
                  <td className="status">
                    <span className={`status-text ${type.color}`}>{type.label}</span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <p style={{ fontFamily: 'monospace', fontWeight: 600 }}>{fmt(tx.totalAmount)}</p>
                  </td>
                  <td className="status">
                    <span className={`status-text ${tx.status === 'POSTED' ? 'status-blue' : 'status-orange'}`}>
                      {tx.status}
                    </span>
                  </td>
                  <td>
                    <p style={{ color: '#738297', fontSize: 11 }}>{totalLines} baris</p>
                    <Link href={`/transactions/${tx.id}`} style={{ color: '#2298F1', fontSize: 11, textDecoration: 'none' }}>
                      Lihat Jurnal →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => i + 1).map((p) => (
            <a key={p} href={`/transactions?page=${p}${searchParams.type ? `&type=${searchParams.type}` : ''}`}
              style={{ padding: '6px 12px', borderRadius: 4, textDecoration: 'none', fontSize: 13, background: p === page ? '#2298F1' : '#313D4E', color: 'white' }}
            >{p}</a>
          ))}
        </div>
      )}
    </div>
  );
}
