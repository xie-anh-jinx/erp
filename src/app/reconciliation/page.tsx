import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export default async function ReconciliationPage() {
  const bankAccounts = await prisma.bankAccount.findMany({ where: { isActive: true } });
  const imports = await prisma.reconciliationImport.findMany({
    orderBy: { importDate: 'desc' },
    take: 10,
    include: { bankAccount: { select: { accountName: true, bankName: true } } },
  });

  const fmt = (v: number) =>
    new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(v || 0);

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Rekonsiliasi Bank</h1>
        <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
          Import mutasi bank (CSV/Excel) dan cocokkan otomatis dengan transaksi sistem
        </p>
      </div>

      {/* Bank Accounts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14, marginBottom: 28 }}>
        {bankAccounts.length === 0 && (
          <div style={{ background: '#273142', borderRadius: 8, padding: 20, border: '1px dashed #4a5568', gridColumn: '1 / -1', textAlign: 'center' }}>
            <i className="zmdi zmdi-bank" style={{ fontSize: 32, color: '#4a5568', display: 'block', marginBottom: 8 }} />
            <p style={{ color: '#738297', margin: 0, fontSize: 13 }}>Belum ada rekening bank. Tambah di Master Data → Bank Accounts</p>
          </div>
        )}
        {bankAccounts.map((bank) => (
          <div key={bank.id} style={{ background: '#273142', borderRadius: 8, padding: 18, border: '1px solid rgba(255,255,255,0.06)', borderTop: '3px solid #2298F1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ background: '#2298F122', color: '#2298F1', padding: '2px 10px', borderRadius: 4, fontSize: 11, fontWeight: 700 }}>{bank.bankName}</span>
              <span style={{ color: '#738297', fontSize: 11 }}>{bank.currency}</span>
            </div>
            <p style={{ fontWeight: 700, fontSize: 14, margin: '0 0 4px' }}>{bank.accountName}</p>
            <p style={{ fontFamily: 'monospace', fontSize: 12, color: '#738297', margin: '0 0 10px' }}>{bank.accountNumber}</p>
            <p style={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 700, color: bank.currentBalance >= 0 ? '#66B92E' : '#D65B4A', margin: 0 }}>
              Rp {fmt(bank.currentBalance)}
            </p>
          </div>
        ))}
      </div>

      {/* Import Section */}
      <div style={{ background: '#273142', borderRadius: 10, padding: 24, marginBottom: 24 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <i className="zmdi zmdi-upload" style={{ color: '#2298F1' }} /> Import Mutasi Bank
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Upload Area */}
          <div>
            <div style={{ border: '2px dashed #4a5568', borderRadius: 8, padding: 32, textAlign: 'center', background: 'rgba(255,255,255,0.02)', cursor: 'pointer' }}>
              <i className="zmdi zmdi-cloud-upload" style={{ fontSize: 40, color: '#4a5568', display: 'block', marginBottom: 12 }} />
              <p style={{ color: '#738297', margin: 0, fontSize: 14 }}>Drag & drop file CSV/Excel</p>
              <p style={{ color: '#4a5568', margin: '8px 0', fontSize: 12 }}>atau</p>
              <label style={{ background: '#2298F1', color: 'white', padding: '8px 20px', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
                Pilih File
                <input type="file" accept=".csv,.xlsx,.xls" style={{ display: 'none' }} />
              </label>
              <p style={{ color: '#4a5568', margin: '12px 0 0', fontSize: 11 }}>Format: CSV dengan kolom Tanggal, Deskripsi, Debit, Kredit</p>
            </div>
          </div>

          {/* Format Guide */}
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: '#9ca3af' }}>Format CSV yang Diterima:</h3>
            <div style={{ background: '#1b2431', borderRadius: 6, padding: 14, fontFamily: 'monospace', fontSize: 11, color: '#66B92E' }}>
              <p style={{ margin: '0 0 4px', color: '#738297' }}>// Header wajib:</p>
              <p style={{ margin: '0 0 2px' }}>date,description,debit,credit</p>
              <p style={{ margin: '0 0 8px', color: '#738297' }}>&nbsp;</p>
              <p style={{ margin: '0 0 2px', color: '#738297' }}>// Contoh data:</p>
              <p style={{ margin: '0 0 2px' }}>2024-01-05,Transfer masuk,0,25000000</p>
              <p style={{ margin: '0 0 2px' }}>2024-01-15,Bayar listrik,2500000,0</p>
              <p style={{ margin: '0', color: '#738297' }}>// dst...</p>
            </div>

            <div style={{ marginTop: 14 }}>
              <p style={{ color: '#738297', fontSize: 12, margin: '0 0 8px' }}>Bank yang didukung:</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['BCA', 'Mandiri', 'BRI', 'BNI', 'CIMB', 'Danamon'].map((bank) => (
                  <span key={bank} style={{ background: '#313D4E', color: '#9ca3af', padding: '4px 12px', borderRadius: 4, fontSize: 12 }}>{bank}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Import History */}
      <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
        <i className="zmdi zmdi-history" style={{ color: '#DA932C' }} /> Riwayat Import
      </h2>

      {imports.length === 0 ? (
        <div style={{ background: '#273142', borderRadius: 8, padding: 32, textAlign: 'center' }}>
          <p style={{ color: '#738297', margin: 0, fontSize: 14 }}>Belum ada import rekonsiliasi</p>
        </div>
      ) : (
        <div className="projects">
          <table className="projects-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Tanggal Import</th>
                <th>Bank / Rekening</th>
                <th>Periode</th>
                <th style={{ textAlign: 'right' }}>Total Baris</th>
                <th style={{ textAlign: 'right' }}>Cocok</th>
                <th style={{ textAlign: 'right' }}>Tidak Cocok</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {imports.map((imp) => (
                <tr key={imp.id}>
                  <td><p>{new Date(imp.importDate).toLocaleDateString('id-ID')}</p></td>
                  <td>
                    <p>{imp.bankAccount.bankName}</p>
                    <p style={{ color: '#738297', fontSize: 11 }}>{imp.bankAccount.accountName}</p>
                  </td>
                  <td><p style={{ fontFamily: 'monospace' }}>{imp.period}</p></td>
                  <td style={{ textAlign: 'right' }}><p style={{ fontFamily: 'monospace' }}>{imp.totalRows}</p></td>
                  <td style={{ textAlign: 'right' }}><p style={{ fontFamily: 'monospace', color: '#66B92E' }}>{imp.matchedRows}</p></td>
                  <td style={{ textAlign: 'right' }}><p style={{ fontFamily: 'monospace', color: imp.unmatchedRows > 0 ? '#D65B4A' : '#738297' }}>{imp.unmatchedRows}</p></td>
                  <td className="status">
                    <span className={`status-text ${imp.status === 'DONE' ? 'status-green' : imp.status === 'PROCESSING' ? 'status-blue' : 'status-orange'}`}>
                      {imp.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
