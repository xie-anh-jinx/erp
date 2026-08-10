import { prisma } from '@/lib/prisma';

export default async function HargaTbsPage() {
  const prices = await prisma.tbsPrice.findMany({
    orderBy: [{ date: 'desc' }, { grade: 'asc' }],
    take: 30,
  });

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: 'white' }}>Harga TBS Harian</h1>
          <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
            Update harga Tandan Buah Segar (TBS) berdasarkan kualitas/grade.
          </p>
        </div>
        <button style={{ background: '#2298F1', color: 'white', padding: '8px 16px', borderRadius: 6, border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
          <i className="zmdi zmdi-plus" /> Update Harga
        </button>
      </div>

      <div className="projects">
        <table className="projects-table" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th>Tanggal Berlaku</th>
              <th>Grade Kualitas</th>
              <th style={{ textAlign: 'right' }}>Harga per Kg (Rp)</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {prices.length === 0 ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', color: '#738297', padding: 32 }}>Belum ada data harga.</td></tr>
            ) : (
              prices.map(p => (
                <tr key={p.id}>
                  <td><p>{new Date(p.date).toLocaleDateString('id-ID')}</p></td>
                  <td>
                    <span style={{ fontSize: 12, background: 'rgba(34,152,241,0.1)', padding: '4px 10px', borderRadius: 4, color: '#2298F1', fontWeight: 600 }}>
                      {p.grade.replace('GRADE_', 'Grade ')}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}><p style={{ fontWeight: 700 }}>
                    {new Intl.NumberFormat('id-ID').format(p.price)}
                  </p></td>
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
