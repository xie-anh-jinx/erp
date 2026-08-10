import { getTaxReport } from '@/app/actions/tax';

export default async function TaxReportPage({
  searchParams,
}: {
  searchParams: { year?: string; month?: string };
}) {
  const year = parseInt(searchParams.year || String(new Date().getFullYear()));
  const month = searchParams.month !== undefined ? parseInt(searchParams.month) : new Date().getMonth();

  const data = await getTaxReport(year, month);

  const fmt = (v: number) =>
    new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(Math.abs(v || 0));

  const monthNames = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const yearOptions = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  const TaxSection = ({
    title, code, subtitle, debit, credit, net, lines, netLabel, positiveIsGood,
  }: {
    title: string; code: string; subtitle: string; debit?: number; credit: number;
    net?: number; lines: any[]; netLabel: string; positiveIsGood?: boolean;
  }) => (
    <div style={{ background: '#273142', borderRadius: 10, marginBottom: 20, overflow: 'hidden' }}>
      <div style={{ background: 'rgba(255,255,255,0.04)', padding: '14px 20px', borderBottom: '1px solid #313D4E', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ background: '#2298F1', color: 'white', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 700 }}>{code}</span>
            <span style={{ fontWeight: 700, fontSize: 15 }}>{title}</span>
          </div>
          <p style={{ color: '#738297', fontSize: 12, margin: '4px 0 0' }}>{subtitle}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ color: '#738297', fontSize: 11, margin: 0 }}>{netLabel}</p>
          <p style={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 700, margin: '4px 0 0',
            color: net !== undefined
              ? (positiveIsGood ? (net > 0 ? '#D65B4A' : '#66B92E') : '#66B92E')
              : '#2298F1'
          }}>
            {net !== undefined ? (
              net > 0 ? `Kurang Bayar: ${fmt(net)}` : `Lebih Bayar: ${fmt(Math.abs(net))}`
            ) : (
              fmt(credit)
            )}
          </p>
        </div>
      </div>

      {debit !== undefined && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 0, borderBottom: '1px solid #313D4E' }}>
          <div style={{ padding: '12px 20px', borderRight: '1px solid #313D4E' }}>
            <p style={{ color: '#738297', fontSize: 11, margin: 0 }}>PPN Keluaran (Output)</p>
            <p style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 600, margin: '4px 0 0', color: '#D65B4A' }}>{fmt(credit)}</p>
          </div>
          <div style={{ padding: '12px 20px', borderRight: '1px solid #313D4E' }}>
            <p style={{ color: '#738297', fontSize: 11, margin: 0 }}>PPN Masukan (Input)</p>
            <p style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 600, margin: '4px 0 0', color: '#66B92E' }}>{fmt(debit)}</p>
          </div>
          <div style={{ padding: '12px 20px' }}>
            <p style={{ color: '#738297', fontSize: 11, margin: 0 }}>Selisih PPN</p>
            <p style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 600, margin: '4px 0 0', color: (credit - debit) > 0 ? '#DA932C' : '#66B92E' }}>
              {credit - debit > 0 ? 'KB: ' : 'LB: '}{fmt(Math.abs(credit - debit))}
            </p>
          </div>
        </div>
      )}

      {lines.length > 0 && (
        <table className="projects-table" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Referensi</th>
              <th>Keterangan</th>
              <th style={{ textAlign: 'right' }}>Jumlah (Rp)</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line: any, i: number) => (
              <tr key={i}>
                <td><p>{new Date(line.journalEntry.date).toLocaleDateString('id-ID')}</p></td>
                <td><p style={{ fontFamily: 'monospace', fontSize: 11 }}>{line.journalEntry.reference || '—'}</p></td>
                <td><p>{line.journalEntry.description}</p></td>
                <td style={{ textAlign: 'right' }}>
                  <p style={{ fontFamily: 'monospace', fontWeight: 500 }}>{fmt(line.credit || line.debit)}</p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {lines.length === 0 && (
        <div style={{ padding: '20px', textAlign: 'center', color: '#738297', fontSize: 13 }}>
          Tidak ada transaksi pajak pada periode ini
        </div>
      )}
    </div>
  );

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Laporan Pajak</h1>
        <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
          Rekapitulasi PPN & PPh — otomatis dari transaksi yang tercatat
        </p>
      </div>

      {/* Period Selector */}
      <form method="get" style={{ display: 'flex', gap: 10, marginBottom: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <select name="month" defaultValue={month}
          style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '8px 12px', fontSize: 13 }}>
          {monthNames.map((m, i) => <option key={i} value={i}>{m}</option>)}
        </select>
        <select name="year" defaultValue={year}
          style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '8px 12px', fontSize: 13 }}>
          {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <button type="submit" style={{ background: '#2298F1', color: 'white', border: 'none', borderRadius: 6, padding: '8px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
          Tampilkan
        </button>
      </form>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14, marginBottom: 28 }}>
        {[
          { label: 'PPN Keluaran', value: data.ppn.out.total, color: '#D65B4A' },
          { label: 'PPN Masukan', value: data.ppn.in.total, color: '#66B92E' },
          { label: 'PPN Kurang/Lebih Bayar', value: data.ppn.kurangLebih, color: data.ppn.kurangLebih > 0 ? '#DA932C' : '#66B92E' },
          { label: 'Total PPh', value: data.pph.total, color: '#8185D6' },
        ].map((card, i) => (
          <div key={i} style={{ background: '#273142', borderRadius: 8, padding: 16, border: '1px solid rgba(255,255,255,0.06)', borderTop: `3px solid ${card.color}` }}>
            <p style={{ color: '#738297', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>{card.label}</p>
            <p style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 700, margin: '8px 0 0', color: card.color }}>
              {fmt(card.value)}
            </p>
          </div>
        ))}
      </div>

      {/* PPN Section */}
      <h2 style={{ fontSize: 16, fontWeight: 700, color: '#DA932C', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
        <i className="zmdi zmdi-receipt" /> Pajak Pertambahan Nilai (PPN)
      </h2>
      <TaxSection
        title="PPN Keluaran & Masukan"
        code="PPN"
        subtitle="Tarif 11% — Masa Pajak: bulan berjalan"
        debit={data.ppn.in.total}
        credit={data.ppn.out.total}
        net={data.ppn.kurangLebih}
        lines={[...data.ppn.out.lines, ...data.ppn.in.lines]}
        netLabel="Posisi PPN"
        positiveIsGood={true}
      />

      {/* PPh Section */}
      <h2 style={{ fontSize: 16, fontWeight: 700, color: '#8185D6', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
        <i className="zmdi zmdi-balance" /> Pajak Penghasilan (PPh)
      </h2>

      {[
        { title: 'PPh Pasal 21 — Gaji & Upah', code: 'PPh 21', subtitle: 'Pemotongan atas penghasilan karyawan', data: data.pph.pph21 },
        { title: 'PPh Pasal 23 — Jasa & Sewa', code: 'PPh 23', subtitle: 'Pemotongan atas jasa dan sewa (tarif 2%)', data: data.pph.pph23 },
        { title: 'PPh Pasal 4 Ayat 2 — Final', code: 'PPh 4(2)', subtitle: 'Pajak final atas sewa tanah/bangunan (tarif 10%)', data: data.pph.pph42 },
        { title: 'PPh Badan — Pajak Perusahaan', code: 'PPh Badan', subtitle: 'Pajak penghasilan badan usaha (tarif 22%)', data: data.pph.pphBadan },
      ].map((section, i) => (
        <TaxSection
          key={i}
          title={section.title}
          code={section.code}
          subtitle={section.subtitle}
          credit={section.data.total}
          lines={section.data.lines}
          netLabel="Total Kewajiban"
        />
      ))}

      {/* Grand Total */}
      <div style={{ background: '#313D4E', borderRadius: 10, padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #4a5568' }}>
        <div>
          <p style={{ fontWeight: 700, fontSize: 16, color: 'white', margin: 0 }}>Total Kewajiban Pajak Bulan Ini</p>
          <p style={{ color: '#738297', fontSize: 12, margin: '4px 0 0' }}>
            PPN Kurang Bayar + Seluruh PPh
          </p>
        </div>
        <p style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 24, margin: 0, color: data.grandTotal > 0 ? '#DA932C' : '#66B92E' }}>
          Rp {fmt(data.grandTotal)}
        </p>
      </div>
    </div>
  );
}
