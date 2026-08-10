'use client';

import { useState } from 'react';
import { payPartner } from '@/app/actions/partner-payment';

type Props = {
  partnerId: string;
  partnerName: string;
  unpaidAmount: number;
};

export function PartnerPaymentForm({ partnerId, partnerName, unpaidAmount }: Props) {
  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState<'bank'|'cash'>('bank');

  const handlePay = async () => {
    if (unpaidAmount <= 0) return alert('Tidak ada tagihan untuk mitra ini');
    if (!confirm(`Bayar tagihan Rp ${new Intl.NumberFormat('id-ID').format(unpaidAmount)} ke ${partnerName}?`)) return;
    
    setLoading(true);
    try {
      await payPartner({ partnerId, amount: unpaidAmount, notes: 'Pelunasan tagihan', paymentMethod: method });
      alert('Pembayaran sukses dan jurnal telah diposting!');
    } catch (e: any) {
      alert('Error: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <select value={method} onChange={e => setMethod(e.target.value as any)} style={{ padding: '6px 10px', borderRadius: 6, background: '#1b2431', border: '1px solid #4a5568', color: 'white', outline: 'none', fontSize: 12 }}>
        <option value="bank">Transfer Bank</option>
        <option value="cash">Kas Tunai</option>
      </select>
      <button onClick={handlePay} disabled={loading || unpaidAmount <= 0} style={{ background: unpaidAmount > 0 ? '#66B92E' : '#4a5568', color: 'white', border: 'none', padding: '6px 12px', borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: unpaidAmount > 0 && !loading ? 'pointer' : 'not-allowed' }}>
        {loading ? 'Proses...' : 'Bayar'}
      </button>
    </div>
  );
}
