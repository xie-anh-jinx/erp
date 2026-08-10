import { getCashFlowAction } from '@/app/actions/report';

export default async function CashFlowPage({
  searchParams,
}: {
  searchParams: { start?: string; end?: string };
}) {
  const data = await getCashFlowAction(searchParams.start, searchParams.end);

  const fmt = (v: number) =>
    new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(Math.abs(v || 0));

  const fmtSigned = (v: number) => {
    const f = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(Math.abs(v));
    return v < 0 ? `(${f})` : f;
  };

  const Section = ({
    title,
    icon,
    color,
    items,
    net,
    description,
  }: {
    title: string;
    icon: string;
    color: string;
    items: { name: string; code: string; amount: number }[];
    net: number;
    description: string;
  }) => (
    <div style={{ marginBottom: 24 }}>
      <div style={{ background: 'rgba(255,255,255,0.04)', borderLeft: `4px solid ${color}`, borderRadius: '0 8px 8px 0', padding: '14px 18px', marginBottom: 2, display: 'flex', alignItems: 'center', gap: 12 }}>
        <i className={`zmdi ${icon}`} style={{ fontSize: 20, color }} />
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, color: 'white' }}>{title}</div>
          <div style={{ color: '#738297', fontSize: 12 }}>{description}</div>
        </div>
      </div>
      <div className="projects">
        <table className="projects-table" style={{ width: '100%' }}>
          <tbody>
            {items.length === 0 && (
              <tr>
                <td colSpan={3} style={{ textAlign: 'center', color: '#738297', padding: 20, fontSize: 13 }}>
                  Tidak ada aktivitas
                </td>
              </tr>
            )}
            {items.map((item, i) => (
              <tr key={i}>
                <td style={{ width: 80 }}><p style={{ fontFamily: 'monospace', fontSize: 11 }}>{item.code}</p></td>
                <td><p>{item.name}</p></td>
                <td style={{ textAlign: 'right' }}>
                  <p style={{ fontFamily: 'monospace', fontWeight: 500, color: item.amount >= 0 ? '#66B92E' : '#D65B4A' }}>
                    {fmtSigned(item.amount)}
                  </p>
                </td>
              </tr>
            ))}
            <tr style={{ background: '#1b2431', borderTop: `1px solid ${color}` }}>
              <td colSpan={2} style={{ fontWeight: 700, padding: '12px 22px', color: 'white' }}>
                Net {title}
              </td>
              <td style={{ textAlign: 'right', padding: '12px 22px' }}>
                <p style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 14, margin: 0, color: net >= 0 ? '#66B92E' : '#D65B4A' }}>
                  {fmtSigned(net)}
                </p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Laporan Arus Kas</h1>
        <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
          Cash Flow Statement — otomatis berdasarkan kategori cashflow pada setiap akun
        </p>
      </div>

      {/* Period Filter */}
      <form method="get" style={{ display: 'flex', gap: 10, marginBottom: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <label style={{ color: '#738297', fontSize: 13 }}>Periode:</label>
        <input type="date" name="start" defaultValue={searchParams.start}
          style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '8px 12px', fontSize: 13 }} />
        <span style={{ color: '#738297' }}>s/d</span>
        <input type="date" name="end" defaultValue={searchParams.end}
          style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '8px 12px', fontSize: 13 }} />
        <button type="submit" style={{ background: '#2298F1', color: 'white', border: 'none', borderRadius: 6, padding: '8px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
          Tampilkan
        </button>
        <a href="/reports/cash-flow" style={{ color: '#738297', fontSize: 12, textDecoration: 'none' }}>Reset</a>
      </form>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14, marginBottom: 28 }}>
        {[
          { label: 'Kas dari Operasi', value: data.netOperating, color: '#2298F1', icon: 'zmdi-repeat' },
          { label: 'Kas dari Investasi', value: data.netInvesting, color: '#DA932C', icon: 'zmdi-trending-up' },
          { label: 'Kas dari Pendanaan', value: data.netFinancing, color: '#8185D6', icon: 'zmdi-money' },
          { label: 'Kenaikan Kas Bersih', value: data.netCashChange, color: data.netCashChange >= 0 ? '#66B92E' : '#D65B4A', icon: 'zmdi-balance' },
        ].map((card, i) => (
          <div key={i} style={{ background: '#273142', borderRadius: 8, padding: 16, border: `1px solid rgba(255,255,255,0.06)`, borderTop: `3px solid ${card.color}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <p style={{ color: '#738297', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>{card.label}</p>
              <i className={`zmdi ${card.icon}`} style={{ fontSize: 18, color: card.color, opacity: 0.7 }} />
            </div>
            <p style={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 700, margin: '10px 0 0', color: card.value >= 0 ? '#66B92E' : '#D65B4A' }}>
              {card.value >= 0 ? '' : '('}
              {fmt(Math.abs(card.value))}
              {card.value < 0 ? ')' : ''}
            </p>
          </div>
        ))}
      </div>

      {/* Detail Sections */}
      <Section
        title="Aktivitas Operasi"
        icon="zmdi-repeat"
        color="#2298F1"
        items={data.operating}
        net={data.netOperating}
        description="Kas dari kegiatan usaha utama (penjualan, pembayaran beban)"
      />
      <Section
        title="Aktivitas Investasi"
        icon="zmdi-trending-up"
        color="#DA932C"
        items={data.investing}
        net={data.netInvesting}
        description="Kas dari pembelian/penjualan aset jangka panjang"
      />
      <Section
        title="Aktivitas Pendanaan"
        icon="zmdi-money"
        color="#8185D6"
        items={data.financing}
        net={data.netFinancing}
        description="Kas dari modal, pinjaman, dan dividen"
      />

      {/* Net Change Summary */}
      <div style={{ background: data.netCashChange >= 0 ? 'rgba(102,185,46,0.1)' : 'rgba(214,91,74,0.1)', border: `1px solid ${data.netCashChange >= 0 ? '#66B92E' : '#D65B4A'}`, borderRadius: 8, padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ fontWeight: 700, fontSize: 16, color: 'white', margin: 0 }}>Kenaikan (Penurunan) Kas Bersih</p>
          <p style={{ color: '#738297', fontSize: 12, margin: '4px 0 0' }}>
            Operasi ({fmtSigned(data.netOperating)}) + Investasi ({fmtSigned(data.netInvesting)}) + Pendanaan ({fmtSigned(data.netFinancing)})
          </p>
        </div>
        <p style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 22, margin: 0, color: data.netCashChange >= 0 ? '#66B92E' : '#D65B4A' }}>
          {data.netCashChange >= 0 ? '' : '('}
          {fmt(Math.abs(data.netCashChange))}
          {data.netCashChange < 0 ? ')' : ''}
        </p>
      </div>
    </div>
  );
}
