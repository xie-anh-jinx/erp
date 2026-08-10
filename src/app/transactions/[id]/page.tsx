import { getTransactionById } from '@/app/actions/transaction';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApprovalWorkflow } from '@/components/ApprovalWorkflow';
import { TransactionAttachments } from '@/components/TransactionAttachments';

export default async function TransactionDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const tx = await getTransactionById(params.id) as any;
  if (!tx) notFound();

  const fmt = (v: number) =>
    new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(v || 0);

  const typeLabel: Record<string, string> = {
    SALE: 'Penjualan', PURCHASE: 'Pembelian', EXPENSE: 'Pengeluaran',
    SALARY: 'Gaji', TRANSFER_CASH_TO_BANK: 'Transfer Kas→Bank',
    TRANSFER_BANK_TO_CASH: 'Transfer Bank→Kas', DEPRECIATION: 'Penyusutan',
    RECEIVE_PAYMENT: 'Terima Pembayaran', PAY_PAYABLE: 'Bayar Hutang',
  };

  const allLines = tx.journalEntries.flatMap((je) => je.lines);
  const totalDebit = allLines.reduce((s, l) => s + l.debit, 0);
  const totalCredit = allLines.reduce((s, l) => s + l.credit, 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01;

  return (
    <div style={{ color: 'white', maxWidth: 900, margin: '0 auto' }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, color: '#738297', fontSize: 13 }}>
        <Link href="/transactions" style={{ color: '#738297', textDecoration: 'none' }}>Transaksi</Link>
        <span>›</span>
        <span style={{ color: 'white' }}>Detail</span>
      </div>

      {/* Header */}
      <div style={{ background: '#273142', borderRadius: 10, padding: 24, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span style={{ background: '#2298F1', color: 'white', padding: '3px 10px', borderRadius: 4, fontSize: 12, fontWeight: 700 }}>
                {typeLabel[tx.type] || tx.type}
              </span>
              <span style={{ background: tx.status === 'POSTED' ? 'rgba(102,185,46,0.2)' : 'rgba(218,147,44,0.2)', color: tx.status === 'POSTED' ? '#66B92E' : '#DA932C', padding: '3px 10px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>
                {tx.status}
              </span>
            </div>
            <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>{tx.description}</h1>
            {tx.reference && (
              <p style={{ color: '#738297', fontSize: 13, margin: '6px 0 0', fontFamily: 'monospace' }}>
                Ref: {tx.reference}
              </p>
            )}
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ color: '#738297', fontSize: 12, margin: 0 }}>Tanggal</p>
            <p style={{ fontWeight: 700, fontSize: 15, margin: '4px 0 0' }}>
              {new Date(tx.date).toLocaleDateString('id-ID', { dateStyle: 'long' })}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 24, marginTop: 20, flexWrap: 'wrap', borderTop: '1px solid #313D4E', paddingTop: 16 }}>
          <div>
            <p style={{ color: '#738297', fontSize: 11, margin: 0, textTransform: 'uppercase' }}>Total Transaksi</p>
            <p style={{ fontFamily: 'monospace', fontSize: 22, fontWeight: 700, margin: '4px 0 0', color: '#2298F1' }}>
              Rp {fmt(tx.totalAmount)}
            </p>
          </div>
          {tx.customer && <div>
            <p style={{ color: '#738297', fontSize: 11, margin: 0, textTransform: 'uppercase' }}>Customer</p>
            <p style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0' }}>{tx.customer.name}</p>
          </div>}
          {tx.vendor && <div>
            <p style={{ color: '#738297', fontSize: 11, margin: 0, textTransform: 'uppercase' }}>Vendor</p>
            <p style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0' }}>{tx.vendor.name}</p>
          </div>}
          {tx.department && <div>
            <p style={{ color: '#738297', fontSize: 11, margin: 0, textTransform: 'uppercase' }}>Departemen</p>
            <p style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0' }}>{tx.department.name}</p>
          </div>}
          {tx.project && <div>
            <p style={{ color: '#738297', fontSize: 11, margin: 0, textTransform: 'uppercase' }}>Proyek</p>
            <p style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0' }}>{tx.project.name}</p>
          </div>}
          {tx.notes && <div>
            <p style={{ color: '#738297', fontSize: 11, margin: 0, textTransform: 'uppercase' }}>Catatan</p>
            <p style={{ fontSize: 13, margin: '4px 0 0', color: '#9ca3af' }}>{tx.notes}</p>
          </div>}
        </div>

        {/* Phase 3: Approval Workflow & Attachments */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'flex-start' }}>
          <ApprovalWorkflow transactionId={tx.id} status={tx.status} />
          <TransactionAttachments transactionId={tx.id} attachments={tx.attachments || []} readonly={tx.status === 'POSTED'} />
        </div>
      </div>

      {/* Journal Entries */}
      {tx.journalEntries.map((je) => (
        <div key={je.id} style={{ background: '#273142', borderRadius: 10, marginBottom: 20, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #313D4E', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <i className="zmdi zmdi-collection-text" style={{ fontSize: 20, color: '#2298F1' }} />
              <div>
                <p style={{ fontWeight: 700, fontSize: 14, margin: 0 }}>Jurnal Otomatis</p>
                <p style={{ color: '#738297', fontSize: 12, margin: '2px 0 0', fontFamily: 'monospace' }}>
                  {new Date(je.date).toLocaleDateString('id-ID')} {je.reference ? `• ${je.reference}` : ''}
                </p>
              </div>
            </div>
            <span style={{ background: isBalanced ? 'rgba(102,185,46,0.2)' : 'rgba(214,91,74,0.2)', color: isBalanced ? '#66B92E' : '#D65B4A', padding: '4px 12px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>
              {isBalanced ? '✓ Balance' : '⚠ Tidak Balance'}
            </span>
          </div>

          <table className="projects-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th style={{ width: 80 }}>Kode</th>
                <th>Nama Akun</th>
                <th>Keterangan</th>
                <th style={{ textAlign: 'right' }}>Debit (Rp)</th>
                <th style={{ textAlign: 'right' }}>Kredit (Rp)</th>
              </tr>
            </thead>
            <tbody>
              {je.lines.map((line) => (
                <tr key={line.id}>
                  <td><p style={{ fontFamily: 'monospace', fontSize: 12 }}>{line.account.code}</p></td>
                  <td>
                    <p>{line.account.name}</p>
                    <p style={{ fontSize: 11, color: '#738297' }}>{line.account.type}</p>
                  </td>
                  <td><p style={{ color: '#9ca3af' }}>{line.description || '—'}</p></td>
                  <td style={{ textAlign: 'right' }}>
                    <p style={{ fontFamily: 'monospace', fontWeight: line.debit > 0 ? 600 : 400, color: line.debit > 0 ? '#2298F1' : '#4a5568' }}>
                      {line.debit > 0 ? fmt(line.debit) : '—'}
                    </p>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <p style={{ fontFamily: 'monospace', fontWeight: line.credit > 0 ? 600 : 400, color: line.credit > 0 ? '#66B92E' : '#4a5568' }}>
                      {line.credit > 0 ? fmt(line.credit) : '—'}
                    </p>
                  </td>
                </tr>
              ))}
              {/* Totals */}
              <tr style={{ background: '#1b2431', borderTop: '2px solid #4a5568' }}>
                <td colSpan={3} style={{ fontWeight: 700, padding: '12px 22px', color: 'white' }}>TOTAL</td>
                <td style={{ textAlign: 'right', fontWeight: 700, padding: '12px 22px', fontFamily: 'monospace', color: '#2298F1' }}>{fmt(totalDebit)}</td>
                <td style={{ textAlign: 'right', fontWeight: 700, padding: '12px 22px', fontFamily: 'monospace', color: '#66B92E' }}>{fmt(totalCredit)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      ))}

      {/* Info Box */}
      <div style={{ background: 'rgba(34,152,241,0.08)', border: '1px solid rgba(34,152,241,0.2)', borderRadius: 8, padding: 16 }}>
        <p style={{ color: '#738297', fontSize: 12, margin: 0 }}>
          <i className="zmdi zmdi-info" style={{ marginRight: 6 }} />
          Jurnal di atas dibuat otomatis oleh sistem berdasarkan jenis transaksi. Jurnal yang sudah di-post tidak dapat diubah untuk menjaga integritas data.
          Untuk koreksi, gunakan transaksi penyesuaian (adjustment).
        </p>
      </div>

      <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
        <Link href="/transactions" style={{ padding: '9px 20px', borderRadius: 6, background: '#313D4E', color: 'white', textDecoration: 'none', fontSize: 13 }}>
          ← Kembali
        </Link>
      </div>
    </div>
  );
}
