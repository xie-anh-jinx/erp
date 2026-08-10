'use client';

import { useState } from 'react';
import { submitForApproval, approveTransaction, rejectTransaction, postTransaction } from '@/app/actions/workflow';

type Props = {
  transactionId: string;
  status: string;
};

export function ApprovalWorkflow({ transactionId, status }: Props) {
  const [loading, setLoading] = useState(false);
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const handleAction = async (action: 'SUBMIT' | 'APPROVE' | 'POST' | 'REJECT') => {
    setLoading(true);
    try {
      if (action === 'SUBMIT') await submitForApproval(transactionId);
      if (action === 'APPROVE') await approveTransaction(transactionId);
      if (action === 'POST') await postTransaction(transactionId);
      if (action === 'REJECT') {
        if (!rejectReason) {
          alert('Alasan penolakan harus diisi');
          return;
        }
        await rejectTransaction(transactionId, rejectReason);
        setShowRejectBox(false);
      }
    } catch (e: any) {
      alert('Error: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'POSTED') {
    return (
      <div style={{ background: 'rgba(102,185,46,0.1)', border: '1px solid rgba(102,185,46,0.3)', borderRadius: 8, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <i className="zmdi zmdi-check-all" style={{ fontSize: 24, color: '#66B92E' }} />
        <div>
          <p style={{ fontWeight: 700, margin: 0, color: '#66B92E', fontSize: 14 }}>Transaksi Diposting</p>
          <p style={{ margin: 0, color: '#9ca3af', fontSize: 12 }}>Jurnal telah dibukukan permanen dan tidak dapat diubah lagi.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: '#273142', borderRadius: 8, padding: 16, border: '1px solid rgba(255,255,255,0.1)', marginTop: 16 }}>
      <h3 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 12px' }}>Approval Workflow</h3>
      
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Status Line */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, background: '#1b2431', padding: '8px 12px', borderRadius: 6 }}>
          <span style={{ fontSize: 12, color: '#738297' }}>Status Saat Ini:</span>
          <span style={{ fontWeight: 700, fontSize: 13, color: status === 'DRAFT' ? '#738297' : status === 'SUBMITTED' ? '#DA932C' : status === 'APPROVED' ? '#2298F1' : '#66B92E' }}>
            {status}
          </span>
        </div>

        {/* Action Buttons */}
        {status === 'DRAFT' && (
          <button onClick={() => handleAction('SUBMIT')} disabled={loading}
            style={{ background: '#DA932C', color: 'white', border: 'none', padding: '8px 16px', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>
            {loading ? 'Processing...' : 'Ajukan (Submit)'}
          </button>
        )}

        {status === 'SUBMITTED' && (
          <>
            <button onClick={() => handleAction('APPROVE')} disabled={loading}
              style={{ background: '#2298F1', color: 'white', border: 'none', padding: '8px 16px', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>
              {loading ? 'Processing...' : 'Setujui (Approve)'}
            </button>
            <button onClick={() => setShowRejectBox(true)} disabled={loading}
              style={{ background: 'transparent', color: '#D65B4A', border: '1px solid #D65B4A', padding: '7px 16px', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>
              Tolak
            </button>
          </>
        )}

        {status === 'APPROVED' && (
          <button onClick={() => handleAction('POST')} disabled={loading}
            style={{ background: '#66B92E', color: 'white', border: 'none', padding: '8px 16px', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>
            {loading ? 'Processing...' : 'Posting ke Buku Besar'}
          </button>
        )}
      </div>

      {showRejectBox && (
        <div style={{ marginTop: 16, background: '#313D4E', padding: 12, borderRadius: 6 }}>
          <textarea
            placeholder="Alasan penolakan..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            style={{ width: '100%', background: '#1b2431', border: '1px solid #4a5568', color: 'white', padding: 10, borderRadius: 4, minHeight: 60, marginBottom: 8 }}
          />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button onClick={() => setShowRejectBox(false)} style={{ background: 'transparent', color: '#9ca3af', border: 'none', cursor: 'pointer', fontSize: 12 }}>Batal</button>
            <button onClick={() => handleAction('REJECT')} disabled={loading} style={{ background: '#D65B4A', color: 'white', border: 'none', padding: '6px 12px', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>
              Kirim Penolakan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
