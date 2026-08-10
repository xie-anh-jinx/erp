import { getAccounts } from '@/app/actions/account';

export default async function COAPage() {
  const accounts = await getAccounts({ activeOnly: true });

  const typeColor: Record<string, string> = {
    ASSET: '#2298F1',
    LIABILITY: '#D65B4A',
    EQUITY: '#DA932C',
    REVENUE: '#66B92E',
    EXPENSE: '#DB66AE',
  };

  const grouped = ['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE'].map((type) => ({
    type,
    accounts: accounts.filter((a) => a.type === type),
  }));

  return (
    <div style={{ color: 'white' }}>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Chart of Accounts (COA)</h1>
          <p style={{ color: '#738297', fontSize: 13, marginTop: 4 }}>{accounts.length} akun terdaftar</p>
        </div>
      </div>

      {grouped.map(({ type, accounts: accs }) => (
        <div key={type} style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{ width: 4, height: 20, background: typeColor[type], borderRadius: 2 }} />
            <h2 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: typeColor[type] }}>{type}</h2>
            <span style={{ color: '#738297', fontSize: 12 }}>({accs.length} akun)</span>
          </div>
          <div className="projects">
            <table className="projects-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th style={{ width: 80 }}>Kode</th>
                  <th>Nama Akun</th>
                  <th>Sub-Tipe</th>
                  <th>Normal</th>
                  <th>Cash Flow</th>
                  <th>Parent</th>
                  <th>Saldo Awal</th>
                  <th>Sistem</th>
                </tr>
              </thead>
              <tbody>
                {accs.map((acc) => (
                  <tr key={acc.id} style={acc.isParent ? { background: 'rgba(255,255,255,0.03)', fontStyle: 'italic' } : {}}>
                    <td><p style={{ fontFamily: 'monospace', fontSize: 12 }}>{acc.code}</p></td>
                    <td>
                      <p style={{ paddingLeft: acc.parentId ? 16 : 0 }}>
                        {acc.isParent ? <strong>{acc.name}</strong> : acc.name}
                      </p>
                    </td>
                    <td><p style={{ color: '#738297', fontSize: 11 }}>{acc.subType || '—'}</p></td>
                    <td>
                      <span className={`status-text ${acc.normalBalance === 'DEBIT' ? 'status-blue' : 'status-green'}`} style={{ fontSize: 11 }}>
                        {acc.normalBalance}
                      </span>
                    </td>
                    <td><p style={{ color: '#738297', fontSize: 11 }}>{acc.cashFlowType || '—'}</p></td>
                    <td><p style={{ color: '#738297', fontSize: 11 }}>{acc.parent?.name || '—'}</p></td>
                    <td><p style={{ fontFamily: 'monospace', fontSize: 11 }}>{acc.openingBalance > 0 ? acc.openingBalance.toLocaleString('id-ID') : '0'}</p></td>
                    <td>
                      {acc.isSystemAccount && (
                        <span style={{ background: 'rgba(218,147,44,0.2)', color: '#DA932C', padding: '2px 8px', borderRadius: 4, fontSize: 10 }}>
                          SISTEM
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
