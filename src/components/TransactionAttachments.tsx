'use client';

import { useState } from 'react';
import { addAttachment, deleteAttachment } from '@/app/actions/attachment';

type Props = {
  transactionId: string;
  attachments: {
    id: string;
    fileName: string;
    filePath: string;
    fileSize: number;
    createdAt: Date;
  }[];
  readonly?: boolean;
};

export function TransactionAttachments({ transactionId, attachments, readonly = false }: Props) {
  const [loading, setLoading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      await addAttachment(transactionId, formData);
    } catch (err: any) {
      alert('Gagal upload: ' + err.message);
    } finally {
      setLoading(false);
      if (e.target) e.target.value = ''; // reset input
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus lampiran ini?')) return;
    setLoading(true);
    try {
      await deleteAttachment(id, transactionId);
    } catch (err: any) {
      alert('Gagal hapus: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fmtSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div style={{ background: '#273142', borderRadius: 8, padding: 16, border: '1px solid rgba(255,255,255,0.1)', marginTop: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
          <i className="zmdi zmdi-attachment" style={{ color: '#2298F1' }} /> Lampiran ({attachments.length})
        </h3>
        {!readonly && (
          <label style={{ background: 'rgba(34,152,241,0.1)', color: '#2298F1', padding: '4px 10px', borderRadius: 4, fontSize: 11, fontWeight: 600, cursor: loading ? 'wait' : 'pointer' }}>
            {loading ? 'Uploading...' : '+ Tambah'}
            <input type="file" onChange={handleFileChange} disabled={loading} style={{ display: 'none' }} />
          </label>
        )}
      </div>

      {attachments.length === 0 ? (
        <p style={{ color: '#738297', fontSize: 12, margin: 0 }}>Belum ada dokumen yang dilampirkan.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {attachments.map((att) => (
            <div key={att.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1b2431', padding: '8px 12px', borderRadius: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
                <i className="zmdi zmdi-file" style={{ color: '#9ca3af', fontSize: 16 }} />
                <div style={{ overflow: 'hidden' }}>
                  <p style={{ margin: 0, fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', maxWidth: 200 }}>
                    {att.fileName}
                  </p>
                  <p style={{ margin: 0, fontSize: 10, color: '#738297' }}>
                    {fmtSize(att.fileSize)} • {new Date(att.createdAt).toLocaleDateString('id-ID')}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <a href={att.filePath} target="_blank" rel="noreferrer" title="Lihat/Download"
                  style={{ background: '#313D4E', color: 'white', border: 'none', padding: '4px 8px', borderRadius: 4, cursor: 'pointer', textDecoration: 'none' }}>
                  <i className="zmdi zmdi-download" style={{ fontSize: 12 }} />
                </a>
                {!readonly && (
                  <button onClick={() => handleDelete(att.id)} disabled={loading} title="Hapus"
                    style={{ background: 'rgba(214,91,74,0.1)', color: '#D65B4A', border: 'none', padding: '4px 8px', borderRadius: 4, cursor: 'pointer' }}>
                    <i className="zmdi zmdi-delete" style={{ fontSize: 12 }} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
