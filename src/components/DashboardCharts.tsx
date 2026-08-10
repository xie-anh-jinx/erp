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

type MonthlyData = {
  month: string;
  revenue: number;
  expenses: number;
  netIncome: number;
};

export function DashboardCharts({ monthlyData }: { monthlyData: MonthlyData[] }) {
  const labels = monthlyData.map((d) => d.month);
  const revenues = monthlyData.map((d) => d.revenue / 1_000_000);
  const expenses = monthlyData.map((d) => d.expenses / 1_000_000);
  const netIncomes = monthlyData.map((d) => d.netIncome / 1_000_000);

  const barData = {
    labels,
    datasets: [
      { label: 'Pendapatan (Jt)', data: revenues, backgroundColor: '#2298F1', borderRadius: 4 },
      { label: 'Pengeluaran (Jt)', data: expenses, backgroundColor: '#D65B4A', borderRadius: 4 },
    ],
  };

  const lineData = {
    labels,
    datasets: [
      {
        label: 'Profit Bersih (Jt)',
        data: netIncomes,
        borderColor: '#66B92E',
        backgroundColor: 'rgba(102, 185, 46, 0.15)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
      },
    ],
  };

  const doughnutData = {
    labels: ['Pendapatan', 'Pengeluaran', 'Profit'],
    datasets: [
      {
        data: [
          revenues.reduce((a, b) => a + b, 0),
          expenses.reduce((a, b) => a + b, 0),
          netIncomes.reduce((a, b) => a + b, 0),
        ],
        backgroundColor: ['rgba(34,152,241,0.7)', 'rgba(214,91,74,0.7)', 'rgba(102,185,46,0.7)'],
        hoverBackgroundColor: ['#2298F1', '#D65B4A', '#66B92E'],
        borderWidth: 0,
      },
    ],
  };

  const tickColor = '#738297';
  const gridColor = 'rgba(255,255,255,0.05)';
  const chartOptions: any = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom', labels: { color: tickColor, boxWidth: 12, font: { size: 11 } } },
    },
    scales: {
      x: { ticks: { color: tickColor }, grid: { color: gridColor } },
      y: { ticks: { color: tickColor }, grid: { color: gridColor } },
    },
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
      <div className="chart" style={{ gridColumn: 'span 2' }}>
        <h3 className="title">Pendapatan & Pengeluaran (6 Bulan)</h3>
        <p className="tagline">dalam jutaan IDR</p>
        <Bar data={barData} options={chartOptions} />
      </div>
      <div className="chart">
        <h3 className="title">Trend Profit</h3>
        <p className="tagline">dalam jutaan IDR</p>
        <Line data={lineData} options={chartOptions} />
      </div>
      <div className="chart">
        <h3 className="title">Komposisi Keuangan</h3>
        <p className="tagline">Total 6 bulan</p>
        <Doughnut data={doughnutData} options={{ responsive: true, plugins: { legend: { position: 'bottom', labels: { color: tickColor, boxWidth: 12, font: { size: 11 } } } } }} />
      </div>
    </div>
  );
}
