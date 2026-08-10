import { getAuditLogs } from '@/app/actions/workflow';

export default async function AuditPage({
  searchParams,
}: {
  searchParams: { page?: string; entityType?: string };
}) {
  const page = parseInt(searchParams.page || '1');
  const limit = 40;
  const offset = (page - 1) * limit;

  const data = await getAuditLogs({
    entityType: searchParams.entityType,
    limit,
    offset,
  });

  const totalPages = Math.ceil(data.total / limit);

  const actionConfig: Record<string, { color: string; icon: string; label: string }> = {
    CREATE: { color: '#66B92E', icon: 'zmdi-plus-circle', label: 'Dibuat' },
    UPDATE: { color: '#2298F1', icon: 'zmdi-edit', label: 'Diubah' },
    DELETE: { color: '#D65B4A', icon: 'zmdi-delete', label: 'Dihapus' },
    SUBMIT: { color: '#DA932C', icon: 'zmdi-upload', label: 'Diajukan' },
    APPROVE: { color: '#66B92E', icon: 'zmdi-check-circle', label: 'Disetujui' },
    POST: { color: '#2298F1', icon: 'zmdi-collection-text', label: 'Diposting' },
    REJECT: { color: '#D65B4A', icon: 'zmdi-close-circle', label: 'Ditolak' },
    REVERSE: { color: '#DB66AE', icon: 'zmdi-undo', label: 'Dibalik' },
  };

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Audit Trail</h1>
        <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>
          Rekam jejak semua perubahan — tidak bisa dihapus atau dimodifikasi
        </p>
      </div>

      {/* Warning badge */}
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(218,147,44,0.15)', border: '1px solid rgba(218,147,44,0.4)', borderRadius: 6, padding: '8px 14px', marginBottom: 20 }}>
        <i className="zmdi zmdi-lock" style={{ color: '#DA932C' }} />
        <span style={{ color: '#DA932C', fontSize: 12, fontWeight: 600 }}>
          Audit log bersifat immutable — tidak dapat diubah atau dihapus oleh siapapun
        </span>
      </div>

      {/* Filters */}
      <form method="get" style={{ display: 'flex', gap: 10, marginBottom: 20, alignItems: 'center' }}>
        <select name="entityType" defaultValue={searchParams.entityType || ''}
          style={{ background: '#313D4E', border: '1px solid #4a5568', color: 'white', borderRadius: 6, padding: '7px 12px', fontSize: 13 }}>
          <option value="">Semua Entitas</option>
          <option value="Transaction">Transaksi</option>
          <option value="Account">Akun</option>
        </select>
        <button type="submit" style={{ background: '#2298F1', color: 'white', border: 'none', borderRadius: 6, padding: '7px 16px', cursor: 'pointer', fontSize: 13 }}>
          Filter
        </button>
        <span style={{ color: '#738297', fontSize: 12 }}>{data.total.toLocaleString('id-ID')} entri</span>
      </form>

      <div className="projects">
        <table className="projects-table" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th style={{ width: 140 }}>Waktu</th>
              <th style={{ width: 100 }}>Aksi</th>
              <th>Entitas</th>
              <th>Pengguna</th>
              <th>Sebelum</th>
              <th>Sesudah</th>
            </tr>
          </thead>
          <tbody>
            {data.logs.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: '#738297', padding: 32 }}>
                  Belum ada riwayat audit
                </td>
              </tr>
            )}
            {data.logs.map((log) => {
              const cfg = actionConfig[log.action] || { color: '#738297', icon: 'zmdi-info', label: log.action };
              const before = log.beforeData ? (() => { try { return JSON.parse(log.beforeData); } catch { return {}; } })() : null;
              const after = log.afterData ? (() => { try { return JSON.parse(log.afterData); } catch { return {}; } })() : null;

              return (
                <tr key={log.id}>
                  <td>
                    <p style={{ fontSize: 12 }}>{new Date(log.createdAt).toLocaleDateString('id-ID')}</p>
                    <p style={{ fontSize: 11, color: '#738297' }}>{new Date(log.createdAt).toLocaleTimeString('id-ID')}</p>
                  </td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: `${cfg.color}22`, color: cfg.color, padding: '3px 10px', borderRadius: 4, fontSize: 11, fontWeight: 700 }}>
                      <i className={`zmdi ${cfg.icon}`} style={{ fontSize: 13 }} />
                      {cfg.label}
                    </span>
                  </td>
                  <td>
                    <p style={{ fontSize: 12 }}>{log.entityType}</p>
                    <p style={{ fontSize: 10, fontFamily: 'monospace', color: '#738297' }}>{log.entityId.slice(0, 16)}…</p>
                  </td>
                  <td>
                    <p style={{ fontSize: 12 }}>{log.userName || '—'}</p>
                    {log.ipAddress && <p style={{ fontSize: 10, color: '#738297', fontFamily: 'monospace' }}>{log.ipAddress}</p>}
                  </td>
                  <td>
                    {before && (
                      <pre style={{ fontSize: 10, color: '#D65B4A', background: 'rgba(214,91,74,0.1)', padding: '4px 8px', borderRadius: 4, margin: 0, maxWidth: 200, overflow: 'hidden' }}>
                        {JSON.stringify(before, null, 1)}
                      </pre>
                    )}
                    {!before && <p style={{ color: '#4a5568', fontSize: 11 }}>—</p>}
                  </td>
                  <td>
                    {after && (
                      <pre style={{ fontSize: 10, color: '#66B92E', background: 'rgba(102,185,46,0.1)', padding: '4px 8px', borderRadius: 4, margin: 0, maxWidth: 200, overflow: 'hidden' }}>
                        {JSON.stringify(after, null, 1)}
                      </pre>
                    )}
                    {!after && <p style={{ color: '#4a5568', fontSize: 11 }}>—</p>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => i + 1).map((p) => (
            <a key={p} href={`/audit?page=${p}${searchParams.entityType ? `&entityType=${searchParams.entityType}` : ''}`}
              style={{ padding: '6px 12px', borderRadius: 4, textDecoration: 'none', fontSize: 13, background: p === page ? '#2298F1' : '#313D4E', color: 'white' }}
            >{p}</a>
          ))}
        </div>
      )}
    </div>
  );
}
