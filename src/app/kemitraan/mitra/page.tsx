import { prisma } from '@/lib/prisma';
import Link from 'next/link';

export default async function MitraPage() {
  const partners = await prisma.partner.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: 'white' }}>Data Mitra Kemitraan</h1>
          <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
            Kelola data petani, kelompok tani, dan penyuplai TBS lainnya.
          </p>
        </div>
        <button style={{ background: '#2298F1', color: 'white', padding: '8px 16px', borderRadius: 6, border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
          <i className="zmdi zmdi-account-add" /> Tambah Mitra
        </button>
      </div>

      <div className="projects">
        <table className="projects-table" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th>Kode</th>
              <th>Nama Mitra</th>
              <th>Tipe</th>
              <th style={{ textAlign: 'right' }}>Luas Kebun (Ha)</th>
              <th>No. Telp</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {partners.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', color: '#738297', padding: 32 }}>Belum ada data mitra.</td></tr>
            ) : (
              partners.map(p => (
                <tr key={p.id}>
                  <td><p style={{ fontFamily: 'monospace' }}>{p.code}</p></td>
                  <td><p style={{ fontWeight: 600 }}>{p.name}</p></td>
                  <td>
                    <span style={{ fontSize: 11, background: '#313D4E', padding: '4px 8px', borderRadius: 4, color: '#9ca3af' }}>
                      {p.type.replace('_', ' ')}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}><p>{p.areaHa}</p></td>
                  <td><p>{p.phone || '-'}</p></td>
                  <td className="status">
                    <span className={`status-text ${p.isActive ? 'status-green' : 'status-red'}`}>
                      {p.isActive ? 'Aktif' : 'Non-aktif'}
                    </span>
                  </td>
                  <td>
                    <button style={{ background: 'transparent', border: '1px solid #4a5568', color: 'white', padding: '4px 8px', borderRadius: 4, cursor: 'pointer' }}>Edit</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
