import { getIncomeStatementAction } from '@/app/actions/report';

type Period = 'monthly' | 'quarterly' | 'quadrimester' | 'semester' | 'annual';

function getPeriodRange(period: Period, year: number, index: number): { start: Date; end: Date; label: string } {
  switch (period) {
    case 'monthly': {
      const start = new Date(year, index, 1);
      const end = new Date(year, index + 1, 0, 23, 59, 59);
      return { start, end, label: start.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) };
    }
    case 'quarterly': {
      const startMonth = index * 3;
      const start = new Date(year, startMonth, 1);
      const end = new Date(year, startMonth + 3, 0, 23, 59, 59);
      return { start, end, label: `Triwulan ${index + 1} ${year}` };
    }
    case 'quadrimester': {
      const startMonth = index * 4;
      const start = new Date(year, startMonth, 1);
      const end = new Date(year, startMonth + 4, 0, 23, 59, 59);
      return { start, end, label: `Caturwulan ${index + 1} ${year}` };
    }
    case 'semester': {
      const startMonth = index * 6;
      const start = new Date(year, startMonth, 1);
      const end = new Date(year, startMonth + 6, 0, 23, 59, 59);
      return { start, end, label: `Semester ${index + 1} ${year}` };
    }
    case 'annual': {
      return {
        start: new Date(year, 0, 1),
        end: new Date(year, 11, 31, 23, 59, 59),
        label: `Tahunan ${year}`,
      };
    }
  }
}

function getPeriodOptions(period: Period): { label: string; index: number }[] {
  switch (period) {
    case 'monthly': return ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'].map((m, i) => ({ label: m, index: i }));
    case 'quarterly': return ['Triwulan 1 (Jan-Mar)','Triwulan 2 (Apr-Jun)','Triwulan 3 (Jul-Sep)','Triwulan 4 (Okt-Des)'].map((l, i) => ({ label: l, index: i }));
    case 'quadrimester': return ['Caturwulan 1 (Jan-Apr)','Caturwulan 2 (Mei-Agu)','Caturwulan 3 (Sep-Des)'].map((l, i) => ({ label: l, index: i }));
    case 'semester': return ['Semester 1 (Jan-Jun)','Semester 2 (Jul-Des)'].map((l, i) => ({ label: l, index: i }));
    case 'annual': return [{ label: 'Seluruh Tahun', index: 0 }];
  }
}

export default async function PeriodicReportPage({
  searchParams,
}: {
  searchParams: { period?: string; year?: string; index?: string };
}) {
  const period = (searchParams.period || 'monthly') as Period;
  const year = parseInt(searchParams.year || String(new Date().getFullYear()));
  const index = parseInt(searchParams.index || String(new Date().getMonth()));

  const { start, end, label } = getPeriodRange(period, year, index);

  const [current, prev] = await Promise.all([
    getIncomeStatementAction(start.toISOString(), end.toISOString()),
    // Previous period for comparison
    (() => {
      let prevStart: Date, prevEnd: Date;
      if (period === 'monthly') {
        prevStart = new Date(year, index - 1, 1);
        prevEnd = new Date(year, index, 0, 23, 59, 59);
      } else if (period === 'quarterly') {
        prevStart = new Date(year, (index - 1) * 3, 1);
        prevEnd = new Date(year, index * 3, 0, 23, 59, 59);
      } else {
        prevStart = new Date(year - 1, 0, 1);
        prevEnd = new Date(year - 1, 11, 31, 23, 59, 59);
      }
      return getIncomeStatementAction(prevStart.toISOString(), prevEnd.toISOString());
    })(),
  ]);

  const fmt = (v: number) =>
    new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(Math.abs(v || 0));

  const pct = (curr: number, prev: number) => {
    if (prev === 0) return curr > 0 ? '+100%' : '0%';
    const change = ((curr - prev) / Math.abs(prev)) * 100;
    return (change >= 0 ? '+' : '') + change.toFixed(1) + '%';
  };

  const options = getPeriodOptions(period);
  const yearOptions = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  const periodTypes: { value: Period; label: string }[] = [
    { value: 'monthly', label: 'Bulanan' },
    { value: 'quarterly', label: 'Triwulan' },
    { value: 'quadrimester', label: 'Caturwulan' },
    { value: 'semester', label: 'Semester' },
    { value: 'annual', label: 'Tahunan' },
  ];

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Laporan Periodik</h1>
        <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
          Laba Rugi per periode — perbandingan dengan periode sebelumnya
        </p>
      </div>

      {/* Period Selector */}
      <form method="get" style={{ display: 'flex', gap: 10, marginBottom: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        {/* Period Type */}
        <div style={{ display: 'flex', gap: 0, borderRadius: 6, overflow: 'hidden', border: '1px solid #4a5568' }}>
          {periodTypes.map((pt) => (
            <button
              key={pt.value}
              type="submit"
              name="period"
              value={pt.value}
              style={{
                padding: '8px 14px',
                border: 'none',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: pt.value === period ? 700 : 400,
                background: pt.value === period ? '#2298F1' : '#313D4E',
                color: 'white',
              }}
            >
              {pt.label}
            </button>
          ))}
        </div>

        {/* Year */}
        <select name="year" defaultValue={year}
          style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '8px 12px', fontSize: 13 }}>
          {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>

        {/* Sub-period */}
        <select name="index" defaultValue={index}
          style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '8px 12px', fontSize: 13 }}>
          {options.map((opt) => (
            <option key={opt.index} value={opt.index}>{opt.label}</option>
          ))}
        </select>

        <button type="submit" style={{ background: '#66B92E', color: 'white', border: 'none', borderRadius: 6, padding: '8px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
          Tampilkan
        </button>
      </form>

      {/* Period Header */}
      <div style={{ background: '#273142', borderRadius: 10, padding: 20, marginBottom: 24, borderLeft: '4px solid #2298F1' }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#2298F1' }}>{label}</h2>
        <p style={{ color: '#738297', margin: '4px 0 0', fontSize: 12 }}>
          {start.toLocaleDateString('id-ID', { dateStyle: 'long' })} s/d {end.toLocaleDateString('id-ID', { dateStyle: 'long' })}
        </p>
      </div>

      {/* Summary KPI Comparison */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 28 }}>
        {[
          { label: 'Total Pendapatan', curr: current.totalRevenue, prev: prev.totalRevenue, color: '#66B92E' },
          { label: 'Total Beban', curr: current.totalExpenses + current.totalCogs, prev: prev.totalExpenses + prev.totalCogs, color: '#D65B4A', isExpense: true },
          { label: 'Laba Bersih', curr: current.netIncome, prev: prev.netIncome, color: current.netIncome >= 0 ? '#66B92E' : '#D65B4A' },
        ].map((kpi, i) => {
          const change = kpi.curr - kpi.prev;
          const changeColor = kpi.isExpense
            ? (change <= 0 ? '#66B92E' : '#D65B4A')
            : (change >= 0 ? '#66B92E' : '#D65B4A');

          return (
            <div key={i} style={{ background: '#273142', borderRadius: 8, padding: 18, border: '1px solid rgba(255,255,255,0.06)' }}>
              <p style={{ color: '#738297', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>{kpi.label}</p>
              <p style={{ fontFamily: 'monospace', fontSize: 20, fontWeight: 700, margin: '8px 0 4px', color: kpi.color }}>
                {fmt(kpi.curr)}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 11, color: changeColor, fontWeight: 600 }}>
                  {change >= 0 ? '▲' : '▼'} {pct(kpi.curr, kpi.prev)}
                </span>
                <span style={{ fontSize: 11, color: '#738297' }}>vs periode sebelumnya</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed Comparison Table */}
      <div className="projects">
        <div className="projects-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="title" style={{ fontSize: 15 }}>Detail Laba Rugi — {label}</span>
        </div>
        <table className="projects-table" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th style={{ width: 80 }}>Kode</th>
              <th>Nama Akun</th>
              <th style={{ textAlign: 'right' }}>Periode Ini (Rp)</th>
              <th style={{ textAlign: 'right' }}>Periode Lalu (Rp)</th>
              <th style={{ textAlign: 'right' }}>Selisih</th>
            </tr>
          </thead>
          <tbody>
            {/* Revenue */}
            <tr style={{ background: '#1a4a2a' }}>
              <td colSpan={5} style={{ fontWeight: 700, color: '#66B92E', padding: '10px 22px', fontSize: 13 }}>PENDAPATAN</td>
            </tr>
            {current.revenues.map((acc: any) => {
              const prevAcc = prev.revenues.find((p: any) => p.id === acc.id);
              const diff = acc.balance - (prevAcc?.balance || 0);
              return (
                <tr key={acc.id}>
                  <td><p style={{ fontFamily: 'monospace', fontSize: 11 }}>{acc.code}</p></td>
                  <td><p style={{ paddingLeft: 12 }}>{acc.name}</p></td>
                  <td style={{ textAlign: 'right' }}><p style={{ fontFamily: 'monospace' }}>{fmt(acc.balance)}</p></td>
                  <td style={{ textAlign: 'right' }}><p style={{ fontFamily: 'monospace', color: '#738297' }}>{fmt(prevAcc?.balance || 0)}</p></td>
                  <td style={{ textAlign: 'right' }}><p style={{ fontFamily: 'monospace', color: diff >= 0 ? '#66B92E' : '#D65B4A', fontWeight: 500 }}>{diff >= 0 ? '+' : ''}{fmt(diff)}</p></td>
                </tr>
              );
            })}
            <tr style={{ background: '#1b2431', borderTop: '1px solid #66B92E' }}>
              <td colSpan={2} style={{ fontWeight: 700, padding: '10px 22px', paddingLeft: 34 }}>Total Pendapatan</td>
              <td style={{ textAlign: 'right', fontWeight: 700, padding: '10px 22px', fontFamily: 'monospace', color: '#66B92E' }}>{fmt(current.totalRevenue)}</td>
              <td style={{ textAlign: 'right', fontWeight: 700, padding: '10px 22px', fontFamily: 'monospace', color: '#738297' }}>{fmt(prev.totalRevenue)}</td>
              <td style={{ textAlign: 'right', fontWeight: 700, padding: '10px 22px', fontFamily: 'monospace', color: (current.totalRevenue - prev.totalRevenue) >= 0 ? '#66B92E' : '#D65B4A' }}>
                {pct(current.totalRevenue, prev.totalRevenue)}
              </td>
            </tr>

            {/* Expenses */}
            <tr style={{ background: '#3a1a1a' }}>
              <td colSpan={5} style={{ fontWeight: 700, color: '#D65B4A', padding: '10px 22px', fontSize: 13 }}>BEBAN OPERASIONAL</td>
            </tr>
            {current.expenses.map((acc: any) => {
              const prevAcc = prev.expenses.find((p: any) => p.id === acc.id);
              const diff = acc.balance - (prevAcc?.balance || 0);
              return (
                <tr key={acc.id}>
                  <td><p style={{ fontFamily: 'monospace', fontSize: 11 }}>{acc.code}</p></td>
                  <td><p style={{ paddingLeft: 12 }}>{acc.name}</p></td>
                  <td style={{ textAlign: 'right' }}><p style={{ fontFamily: 'monospace' }}>{fmt(acc.balance)}</p></td>
                  <td style={{ textAlign: 'right' }}><p style={{ fontFamily: 'monospace', color: '#738297' }}>{fmt(prevAcc?.balance || 0)}</p></td>
                  <td style={{ textAlign: 'right' }}><p style={{ fontFamily: 'monospace', color: diff <= 0 ? '#66B92E' : '#D65B4A', fontWeight: 500 }}>{diff >= 0 ? '+' : ''}{fmt(diff)}</p></td>
                </tr>
              );
            })}
            <tr style={{ background: '#1b2431', borderTop: '1px solid #D65B4A' }}>
              <td colSpan={2} style={{ fontWeight: 700, padding: '10px 22px', paddingLeft: 34 }}>Total Beban</td>
              <td style={{ textAlign: 'right', fontWeight: 700, padding: '10px 22px', fontFamily: 'monospace', color: '#D65B4A' }}>({fmt(current.totalExpenses)})</td>
              <td style={{ textAlign: 'right', fontWeight: 700, padding: '10px 22px', fontFamily: 'monospace', color: '#738297' }}>({fmt(prev.totalExpenses)})</td>
              <td style={{ textAlign: 'right', fontWeight: 700, padding: '10px 22px', fontFamily: 'monospace', color: (current.totalExpenses - prev.totalExpenses) <= 0 ? '#66B92E' : '#D65B4A' }}>
                {pct(current.totalExpenses, prev.totalExpenses)}
              </td>
            </tr>

            {/* Net Income */}
            <tr style={{ background: current.netIncome >= 0 ? '#1a3a1a' : '#3a1a1a', borderTop: '2px solid #4a5568' }}>
              <td colSpan={2} style={{ fontWeight: 700, fontSize: 15, padding: '14px 22px', color: 'white' }}>LABA BERSIH</td>
              <td style={{ textAlign: 'right', fontWeight: 700, fontSize: 15, padding: '14px 22px', fontFamily: 'monospace', color: current.netIncome >= 0 ? '#66B92E' : '#D65B4A' }}>
                {current.netIncome >= 0 ? fmt(current.netIncome) : `(${fmt(Math.abs(current.netIncome))})`}
              </td>
              <td style={{ textAlign: 'right', fontWeight: 700, padding: '14px 22px', fontFamily: 'monospace', color: '#738297' }}>
                {prev.netIncome >= 0 ? fmt(prev.netIncome) : `(${fmt(Math.abs(prev.netIncome))})`}
              </td>
              <td style={{ textAlign: 'right', fontWeight: 700, padding: '14px 22px', fontFamily: 'monospace', color: (current.netIncome - prev.netIncome) >= 0 ? '#66B92E' : '#D65B4A' }}>
                {pct(current.netIncome, prev.netIncome)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
