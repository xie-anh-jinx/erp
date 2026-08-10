import type { Metadata } from 'next';
import './globals.css';
import './dashboard.scss';
import Link from 'next/link';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'FIMS — Financial Information Management System',
  description: 'Sistem Manajemen Keuangan Terpadu',
};

const navItems = [
  {
    label: 'Palm Management',
    icon: 'zmdi-view-dashboard',
    children: [
      { href: '/', label: 'Dashboard Operasional', icon: 'zmdi-chart-donut' },
      { href: '/kemitraan/mitra', label: 'Data Mitra', icon: 'zmdi-accounts' },
      { href: '/kemitraan/timbangan', label: 'Timbangan TBS', icon: 'zmdi-truck' },
      { href: '/kemitraan/pembayaran', label: 'Pembayaran Mitra', icon: 'zmdi-money-box' },
    ],
  },
  {
    label: 'Master & Setup',
    icon: 'zmdi-settings',
    children: [
      { href: '/kemitraan/harga-tbs', label: 'Harga TBS', icon: 'zmdi-trending-up' },
    ],
  },
  {
    label: 'Keuangan (FIMS)',
    icon: 'zmdi-money',
    children: [
      { href: '/finance', label: 'Dashboard Keuangan', icon: 'zmdi-view-dashboard' },
      { href: '/transactions', label: 'Transaksi', icon: 'zmdi-file-text' },
      { href: '/ledger', label: 'General Ledger', icon: 'zmdi-collection-text' },
      { href: '/buku-besar', label: 'Buku Besar', icon: 'zmdi-book' },
      { href: '/reports/trial-balance', label: 'Neraca Saldo', icon: 'zmdi-equalizer' },
      { href: '/reports/balance-sheet', label: 'Neraca', icon: 'zmdi-balance' },
      { href: '/reports/income-statement', label: 'Laba Rugi', icon: 'zmdi-trending-up' },
      { href: '/reports/tax', label: 'Laporan Pajak', icon: 'zmdi-receipt' },
      { href: '/reconciliation', label: 'Rekonsiliasi Bank', icon: 'zmdi-balance' },
      { href: '/audit', label: 'Audit Trail', icon: 'zmdi-shield-security' },
    ],
  },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/material-design-iconic-font/2.2.0/css/material-design-iconic-font.min.css" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body style={{ fontFamily: 'Montserrat, Inter, sans-serif', minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#1b2431' }}>
        {/* Navbar */}
        <nav className="navbar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0', position: 'sticky', top: 0, zIndex: 100, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <a href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', minWidth: 240, textDecoration: 'none' }}>
            <i className="zmdi zmdi-money" style={{ fontSize: 22, color: '#2298F1' }} />
            <span style={{ color: 'white', fontWeight: 700, fontSize: 16, letterSpacing: '0.5px' }}>FIMS</span>
            <span style={{ color: '#738297', fontSize: 11, marginLeft: 4 }}>Financial System</span>
          </a>
          <div style={{ flex: 1, padding: '0 16px' }}>
            <input style={{ width: '100%', maxWidth: 400, background: 'rgba(255,255,255,0.07)', border: 'none', borderRadius: 6, padding: '8px 14px', color: 'white', outline: 'none', fontSize: 13 }} type="text" placeholder="Cari transaksi, akun, laporan..." />
          </div>
          <div style={{ padding: '0 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ color: '#738297', fontSize: 12 }}>PT. Nusantara Maju Sejahtera</span>
            <a href="#" style={{ color: '#738297', fontSize: 12, textDecoration: 'none' }}>Keluar</a>
          </div>
        </nav>

        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Sidebar */}
          <nav className="sidebar" style={{ width: 240, minWidth: 240, display: 'flex', flexDirection: 'column', overflow: 'auto', paddingTop: 8 }}>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {navItems.map((item, idx) =>
                'children' in item && item.children ? (
                  <li key={idx} style={{ paddingTop: 8 }}>
                    <div style={{ color: '#4a5568', fontSize: 10, textTransform: 'uppercase', letterSpacing: '1px', padding: '6px 16px', fontWeight: 600 }}>
                      {item.label}
                    </div>
                    {item.children.map((child, cidx) => (
                      <Link key={cidx} className="nav-link" href={child.href} style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
                        <i className={`zmdi ${child.icon}`} style={{ fontSize: 16, minWidth: 20 }} />
                        <span style={{ fontSize: 13 }}>{child.label}</span>
                      </Link>
                    ))}
                  </li>
                ) : (
                  <li key={idx}>
                    <Link className="nav-link" href={(item as any).href} style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
                      <i className={`zmdi ${item.icon}`} style={{ fontSize: 16, minWidth: 20 }} />
                      <span style={{ fontSize: 13 }}>{item.label}</span>
                    </Link>
                  </li>
                )
              )}
            </ul>
          </nav>

          {/* Main Content */}
          <main style={{ flex: 1, padding: '24px', overflow: 'auto', minHeight: 'calc(100vh - 52px)' }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
