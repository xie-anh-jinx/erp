'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createTransactionAction } from '@/app/actions/transaction';

const TRANSACTION_TYPES = [
  { group: 'Pendapatan', options: [
    { value: 'SALE', label: 'Penjualan Jasa', category: 'service' },
    { value: 'SALE', label: 'Penjualan Barang', category: 'goods' },
    { value: 'SALE', label: 'Penjualan Proyek', category: 'project' },
    { value: 'RECEIVE_PAYMENT', label: 'Terima Pembayaran Piutang', category: 'cash' },
  ]},
  { group: 'Pengeluaran', options: [
    { value: 'EXPENSE', label: 'Listrik & Air', category: 'electricity' },
    { value: 'EXPENSE', label: 'Internet & Telepon', category: 'internet' },
    { value: 'EXPENSE', label: 'ATK & Perlengkapan', category: 'atk' },
    { value: 'EXPENSE', label: 'BBM & Transportasi', category: 'fuel' },
    { value: 'EXPENSE', label: 'Sewa Kantor', category: 'rent' },
    { value: 'EXPENSE', label: 'Pemasaran & Iklan', category: 'marketing' },
    { value: 'EXPENSE', label: 'Biaya Perjalanan', category: 'travel' },
    { value: 'EXPENSE', label: 'Biaya Bank', category: 'bank_fee' },
    { value: 'EXPENSE', label: 'Pengeluaran Lainnya', category: 'other' },
  ]},
  { group: 'Pembelian Aset', options: [
    { value: 'PURCHASE', label: 'Beli Komputer / Laptop', category: 'computer' },
    { value: 'PURCHASE', label: 'Beli Kendaraan', category: 'vehicle' },
    { value: 'PURCHASE', label: 'Beli Peralatan', category: 'equipment' },
    { value: 'PURCHASE', label: 'Beli Inventaris', category: 'inventory' },
  ]},
  { group: 'Penggajian', options: [
    { value: 'SALARY', label: 'Pembayaran Gaji (Kas)', category: 'cash' },
    { value: 'SALARY', label: 'Pembayaran Gaji (Bank)', category: 'bank' },
  ]},
  { group: 'Transfer', options: [
    { value: 'TRANSFER_CASH_TO_BANK', label: 'Kas → Bank', category: '' },
    { value: 'TRANSFER_BANK_TO_CASH', label: 'Bank → Kas', category: '' },
    { value: 'PAY_PAYABLE', label: 'Bayar Hutang Usaha', category: 'cash' },
  ]},
  { group: 'Penyesuaian', options: [
    { value: 'DEPRECIATION', label: 'Penyusutan Peralatan', category: 'equipment' },
    { value: 'DEPRECIATION', label: 'Penyusutan Komputer', category: 'computer' },
    { value: 'DEPRECIATION', label: 'Penyusutan Kendaraan', category: 'vehicle' },
    { value: 'DEPRECIATION', label: 'Penyusutan Bangunan', category: 'building' },
  ]},
];

export default function NewTransactionPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [selectedGroup, setSelectedGroup] = useState('');

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: '#313D4E',
    border: '1px solid #4a5568',
    color: 'white',
    borderRadius: 6,
    padding: '9px 14px',
    fontSize: 14,
    outline: 'none',
    boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    color: '#9ca3af',
    fontSize: 12,
    marginBottom: 6,
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);
    const typeKey = formData.get('typeKey') as string;

    // Parse the typeKey back into type+category
    const [type, ...catParts] = typeKey.split('|');
    const category = catParts.join('|') || undefined;

    const input = {
      date: new Date(formData.get('date') as string),
      type,
      category: category || undefined,
      reference: (formData.get('reference') as string) || undefined,
      description: formData.get('description') as string,
      totalAmount: parseFloat(formData.get('totalAmount') as string),
      notes: (formData.get('notes') as string) || undefined,
    };

    startTransition(async () => {
      const result = await createTransactionAction(input);
      if (result.success) {
        router.push('/transactions');
      } else {
        setError(result.error || 'Gagal menyimpan transaksi');
      }
    });
  }

  return (
    <div style={{ color: 'white', maxWidth: 760, margin: '0 auto' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Transaksi Baru</h1>
        <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
          Pilih jenis transaksi dan isi detail — jurnal akuntansi dibuat otomatis
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ background: '#273142', borderRadius: 10, padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Type Selection */}
          <div>
            <label style={labelStyle}>Jenis Transaksi *</label>
            <select name="typeKey" required style={inputStyle} onChange={(e) => setSelectedGroup(e.target.value)}>
              <option value="">— Pilih Jenis Transaksi —</option>
              {TRANSACTION_TYPES.map((group) => (
                <optgroup key={group.group} label={group.group}>
                  {group.options.map((opt, i) => (
                    <option key={i} value={`${opt.value}|${opt.category}`}>
                      {opt.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <p style={{ color: '#738297', fontSize: 11, marginTop: 6 }}>
              💡 Jurnal debit/kredit akan dibuat otomatis sesuai jenis transaksi
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Date */}
            <div>
              <label style={labelStyle}>Tanggal Transaksi *</label>
              <input
                type="date"
                name="date"
                required
                defaultValue={new Date().toISOString().split('T')[0]}
                style={inputStyle}
              />
            </div>

            {/* Reference */}
            <div>
              <label style={labelStyle}>No. Referensi / Invoice</label>
              <input
                type="text"
                name="reference"
                placeholder="Contoh: INV/2024/001"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label style={labelStyle}>Deskripsi Transaksi *</label>
            <input
              type="text"
              name="description"
              required
              placeholder="Contoh: Pembayaran tagihan listrik kantor Januari 2024"
              style={inputStyle}
            />
          </div>

          {/* Amount */}
          <div>
            <label style={labelStyle}>Jumlah (Rp) *</label>
            <input
              type="number"
              name="totalAmount"
              required
              min="1"
              step="1"
              placeholder="Contoh: 5000000"
              style={inputStyle}
            />
            <p style={{ color: '#738297', fontSize: 11, marginTop: 6 }}>
              Masukkan nilai tanpa titik atau koma (contoh: 5000000 untuk Rp 5.000.000)
            </p>
          </div>

          {/* Notes */}
          <div>
            <label style={labelStyle}>Catatan (Opsional)</label>
            <textarea
              name="notes"
              rows={3}
              placeholder="Catatan tambahan..."
              style={{ ...inputStyle, resize: 'vertical' }}
            />
          </div>

          {/* Error */}
          {error && (
            <div style={{ background: 'rgba(214,91,74,0.15)', border: '1px solid #D65B4A', borderRadius: 8, padding: 16 }}>
              <p style={{ color: '#D65B4A', margin: 0, fontWeight: 600 }}>⚠ {error}</p>
            </div>
          )}

          {/* Auto-Journal Preview notice */}
          <div style={{ background: 'rgba(34,152,241,0.1)', border: '1px solid rgba(34,152,241,0.3)', borderRadius: 8, padding: 14 }}>
            <p style={{ color: '#2298F1', margin: 0, fontSize: 12, fontWeight: 500 }}>
              ℹ Jurnal akuntansi (debit & kredit) akan dibuat secara otomatis berdasarkan jenis transaksi yang Anda pilih. Anda tidak perlu mengisi jurnal secara manual.
            </p>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <a href="/transactions" style={{ padding: '10px 24px', borderRadius: 6, background: '#313D4E', color: 'white', textDecoration: 'none', fontSize: 14 }}>
              Batal
            </a>
            <button
              type="submit"
              disabled={isPending}
              style={{ padding: '10px 28px', borderRadius: 6, background: isPending ? '#4a5568' : '#2298F1', color: 'white', border: 'none', cursor: isPending ? 'not-allowed' : 'pointer', fontSize: 14, fontWeight: 600 }}
            >
              {isPending ? '⏳ Menyimpan...' : '✓ Simpan & Posting Jurnal'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
