'use client';

import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement,
  LineElement,
  PointElement,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend, ArcElement, LineElement, PointElement, Filler);

type Props = {
  monthlyData: { month: string; revenue: number; expense: number }[];
  topExpenses: { name: string; code: string; total: number }[];
  txTypeCounts: { type: string; _count: { id: number }; _sum: { totalAmount: number | null } }[];
};

const tickColor = '#738297';
const gridColor = 'rgba(255,255,255,0.05)';

export function AnalyticsCharts({ monthlyData, topExpenses, txTypeCounts }: Props) {
  const labels = monthlyData.map((d) => d.month);

  const barData = {
    labels,
    datasets: [
      { label: 'Pendapatan', data: monthlyData.map((d) => d.revenue / 1_000_000), backgroundColor: 'rgba(102,185,46,0.7)', borderRadius: 4 },
      { label: 'Pengeluaran', data: monthlyData.map((d) => d.expense / 1_000_000), backgroundColor: 'rgba(214,91,74,0.7)', borderRadius: 4 },
    ],
  };

  const profitData = {
    labels,
    datasets: [
      {
        label: 'Profit (Jt)',
        data: monthlyData.map((d) => (d.revenue - d.expense) / 1_000_000),
        borderColor: '#2298F1',
        backgroundColor: 'rgba(34,152,241,0.12)',
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointBackgroundColor: '#2298F1',
      },
    ],
  };

  const PALETTE = ['#2298F1', '#66B92E', '#D65B4A', '#DA932C', '#8185D6', '#DB66AE', '#26D7AE', '#FA8231'];

  const doughnutData = {
    labels: topExpenses.slice(0, 6).map((e) => e.name.length > 20 ? e.name.slice(0, 20) + '…' : e.name),
    datasets: [
      {
        data: topExpenses.slice(0, 6).map((e) => e.total / 1_000_000),
        backgroundColor: PALETTE.map((c) => c + 'CC'),
        hoverBackgroundColor: PALETTE,
        borderWidth: 0,
      },
    ],
  };

  const barOpts: any = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom', labels: { color: tickColor, boxWidth: 12, font: { size: 11 } } },
      tooltip: { callbacks: { label: (ctx: any) => ` ${ctx.dataset.label}: Rp ${(ctx.parsed.y * 1_000_000).toLocaleString('id-ID')}` } },
    },
    scales: {
      x: { ticks: { color: tickColor }, grid: { color: gridColor } },
      y: { ticks: { color: tickColor, callback: (v: any) => `${v}Jt` }, grid: { color: gridColor } },
    },
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
      <div className="chart" style={{ gridColumn: 'span 2' }}>
        <h3 className="title">Pendapatan vs Pengeluaran per Bulan</h3>
        <p className="tagline">dalam jutaan IDR (YTD)</p>
        <Bar data={barData} options={barOpts} />
      </div>

      <div className="chart">
        <h3 className="title">Trend Profit Bulanan</h3>
        <p className="tagline">dalam jutaan IDR (YTD)</p>
        <Line data={profitData} options={barOpts} />
      </div>

      <div className="chart">
        <h3 className="title">Komposisi Pengeluaran</h3>
        <p className="tagline">6 akun terbesar (jutaan IDR)</p>
        <Doughnut
          data={doughnutData}
          options={{
            responsive: true,
            plugins: {
              legend: { position: 'bottom', labels: { color: tickColor, boxWidth: 10, font: { size: 10 } } },
              tooltip: { callbacks: { label: (ctx: any) => ` ${ctx.label}: Rp ${(ctx.parsed * 1_000_000).toLocaleString('id-ID')}` } },
            },
          }}
        />
      </div>
    </div>
  );
}
