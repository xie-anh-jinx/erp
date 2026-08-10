'use client';

import { useState } from 'react';
import { createScaleTicket } from '@/app/actions/scale-ticket';

type Partner = { id: string; name: string; code: string };
type TbsPrice = { grade: string; price: number };

export function ScaleTicketForm({ partners, latestPrices }: { partners: Partner[], latestPrices: TbsPrice[] }) {
  const [loading, setLoading] = useState(false);
  const [partnerId, setPartnerId] = useState(partners[0]?.id || '');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [driverName, setDriverName] = useState('');
  const [grossWeight, setGrossWeight] = useState<number>(0);
  const [tareWeight, setTareWeight] = useState<number>(0);
  const [grade, setGrade] = useState(latestPrices[0]?.grade || 'GRADE_A');

  const selectedPrice = latestPrices.find(p => p.grade === grade)?.price || 0;
  const netWeight = Math.max(0, grossWeight - tareWeight);
  const totalAmount = netWeight * selectedPrice;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (netWeight <= 0) return alert('Berat bersih harus lebih dari 0');
    setLoading(true);
    try {
      await createScaleTicket({ partnerId, vehicleNumber, driverName, grossWeight, tareWeight, grade, pricePerKg: selectedPrice });
      alert('Tiket berhasil disimpan & dijurnal otomatis!');
      setVehicleNumber(''); setDriverName(''); setGrossWeight(0); setTareWeight(0);
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ background: '#273142', borderRadius: 8, padding: 24, border: '1px solid rgba(255,255,255,0.06)' }}>
      <h2 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 16px' }}>Input Timbangan Baru</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: '#9ca3af', marginBottom: 6 }}>Mitra Kemitraan</label>
          <select value={partnerId} onChange={e => setPartnerId(e.target.value)} required style={{ width: '100%', padding: 10, borderRadius: 6, background: '#1b2431', border: '1px solid #4a5568', color: 'white', outline: 'none' }}>
            {partners.map(p => <option key={p.id} value={p.id}>{p.code} - {p.name}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: '#9ca3af', marginBottom: 6 }}>Grade TBS</label>
          <select value={grade} onChange={e => setGrade(e.target.value)} required style={{ width: '100%', padding: 10, borderRadius: 6, background: '#1b2431', border: '1px solid #4a5568', color: 'white', outline: 'none' }}>
            {latestPrices.map(p => <option key={p.grade} value={p.grade}>{p.grade.replace('GRADE_', 'Grade ')} - Rp {p.price}/Kg</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: '#9ca3af', marginBottom: 6 }}>Nomor Polisi (Truk)</label>
          <input type="text" value={vehicleNumber} onChange={e => setVehicleNumber(e.target.value)} required style={{ width: '100%', padding: 10, borderRadius: 6, background: '#1b2431', border: '1px solid #4a5568', color: 'white', outline: 'none' }} placeholder="BM 1234 XY" />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: '#9ca3af', marginBottom: 6 }}>Nama Supir</label>
          <input type="text" value={driverName} onChange={e => setDriverName(e.target.value)} required style={{ width: '100%', padding: 10, borderRadius: 6, background: '#1b2431', border: '1px solid #4a5568', color: 'white', outline: 'none' }} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 24, padding: 16, background: '#1b2431', borderRadius: 6 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: '#9ca3af', marginBottom: 6 }}>Berat Kotor (Gross) Kg</label>
          <input type="number" value={grossWeight || ''} onChange={e => setGrossWeight(Number(e.target.value))} required min={1} style={{ width: '100%', padding: 10, borderRadius: 6, background: '#273142', border: '1px solid #4a5568', color: 'white', outline: 'none', fontSize: 18, fontWeight: 700 }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: '#9ca3af', marginBottom: 6 }}>Berat Kendaraan (Tare) Kg</label>
          <input type="number" value={tareWeight || ''} onChange={e => setTareWeight(Number(e.target.value))} required min={0} style={{ width: '100%', padding: 10, borderRadius: 6, background: '#273142', border: '1px solid #4a5568', color: 'white', outline: 'none', fontSize: 18, fontWeight: 700 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', borderLeft: '1px dashed #4a5568', paddingLeft: 16 }}>
          <span style={{ fontSize: 11, color: '#738297', textTransform: 'uppercase' }}>Netto</span>
          <span style={{ fontSize: 24, fontWeight: 700, color: '#2298F1' }}>{netWeight} <small style={{ fontSize: 14 }}>Kg</small></span>
          <span style={{ fontSize: 14, color: '#66B92E', fontWeight: 600, marginTop: 4 }}>Rp {new Intl.NumberFormat('id-ID').format(totalAmount)}</span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" disabled={loading} style={{ background: '#2298F1', color: 'white', padding: '10px 24px', borderRadius: 6, border: 'none', fontSize: 14, fontWeight: 600, cursor: loading ? 'wait' : 'pointer' }}>
          {loading ? 'Menyimpan...' : 'Simpan & Posting Jurnal'}
        </button>
      </div>
    </form>
  );
}
