import React, { useEffect, useState } from 'react';
import { getInvoices, markPaid, predictFailure } from '../api/api';

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [predictions, setPredictions] = useState({});
  const [predLoading, setPredLoading] = useState({});
  const [toast, setToast] = useState('');
  const [filter, setFilter] = useState('ALL');

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const load = async () => {
    setLoading(true);
    try { const res = await getInvoices(); setInvoices(res.data); }
    catch { showToast('❌ Failed to load invoices'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleMarkPaid = async (id, num) => {
    if (!window.confirm(`Mark invoice ${num} as PAID?`)) return;
    try { await markPaid(id); await load(); showToast('✅ Invoice marked as paid!'); }
    catch { showToast('❌ Failed to update invoice'); }
  };

  const handlePredict = async (id) => {
    setPredLoading(prev => ({ ...prev, [id]: true }));
    try {
      const res = await predictFailure(id);
      setPredictions(prev => ({ ...prev, [id]: res.data }));
      showToast('🤖 AI prediction complete!');
    } catch {
      setPredictions(prev => ({ ...prev, [id]: { failure_risk:'AI Offline', failure_probability: null } }));
      showToast('⚠️ AI service is offline. Start python app.py');
    } finally { setPredLoading(prev => ({ ...prev, [id]: false })); }
  };

  const statuses = ['ALL','PENDING','PAID','FAILED','OVERDUE'];
  const filtered = filter === 'ALL' ? invoices : invoices.filter(i => i.status === filter);

  const statusBg   = { PAID:'#d1fae5', PENDING:'#fef3c7', FAILED:'#fee2e2', OVERDUE:'#ffedd5' };
  const statusText = { PAID:'#065f46', PENDING:'#92400e', FAILED:'#991b1b', OVERDUE:'#9a3412' };

  const total = invoices.length;
  const paid = invoices.filter(i=>i.status==='PAID').length;
  const revenue = invoices.filter(i=>i.status==='PAID').reduce((s,i)=>s+i.amount,0);

  return (
    <div style={styles.page}>
      {toast && <div style={styles.toast}>{toast}</div>}

      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Invoices</h1>
          <p style={styles.subtitle}>{paid}/{total} paid · ₹{revenue.toLocaleString()} collected</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={styles.cardRow}>
        {[
          { label:'Total Invoices', val: total, color:'#6366f1' },
          { label:'Paid', val: paid, color:'#10b981' },
          { label:'Pending', val: invoices.filter(i=>i.status==='PENDING').length, color:'#f59e0b' },
          { label:'Failed', val: invoices.filter(i=>i.status==='FAILED').length, color:'#ef4444' },
        ].map(c => (
          <div key={c.label} style={{ ...styles.miniCard, borderLeft:`4px solid ${c.color}` }}>
            <p style={{ margin:0, fontSize:'12px', color:'#94a3b8', fontWeight:'600', textTransform:'uppercase' }}>{c.label}</p>
            <h2 style={{ margin:'4px 0 0', color: c.color, fontSize:'28px', fontWeight:'900' }}>{c.val}</h2>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div style={styles.tabs}>
        {statuses.map(s => (
          <button key={s} style={{ ...styles.tab, ...(filter===s ? styles.tabActive : {}) }} onClick={() => setFilter(s)}>{s}</button>
        ))}
      </div>

      {loading ? <p style={styles.empty}>Loading invoices...</p> :
        filtered.length === 0 ? <p style={styles.empty}>No invoices with status "{filter}". Create a subscription to auto-generate invoices.</p> : (
          <div style={styles.tableBox}>
            <table style={styles.table}>
              <thead>
                <tr style={{ background:'#f8fafc' }}>
                  {['Invoice #','Subscription','Amount','Status','Issue Date','Due Date','Failure Risk','Actions'].map(h => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(inv => (
                  <tr key={inv.id} style={styles.tr}
                    onMouseEnter={e => e.currentTarget.style.background='#f8fafc'}
                    onMouseLeave={e => e.currentTarget.style.background='white'}>
                    <td style={styles.td}><b style={{ color:'#6366f1' }}>{inv.invoiceNumber}</b></td>
                    <td style={styles.td}>#{inv.subscription?.id || '—'}</td>
                    <td style={styles.td}><b>₹{inv.amount?.toLocaleString()}</b></td>
                    <td style={styles.td}>
                      <span style={{ padding:'4px 12px', borderRadius:'20px', fontSize:'11px', fontWeight:'700', background: statusBg[inv.status]||'#f1f5f9', color: statusText[inv.status]||'#64748b' }}>
                        {inv.status}
                      </span>
                    </td>
                    <td style={styles.td}>{inv.issueDate || '—'}</td>
                    <td style={styles.td}>{inv.dueDate || '—'}</td>
                    <td style={styles.td}>
                      {predictions[inv.id] ? (
                        <div>
                          <span style={{ fontWeight:'700', color: (predictions[inv.id].failure_probability||0) > 0.5 ? '#ef4444':'#10b981' }}>
                            {predictions[inv.id].failure_risk}
                          </span>
                          {predictions[inv.id].failure_probability != null && (
                            <div style={{ fontSize:'11px', color:'#94a3b8', marginTop:'2px' }}>
                              {(predictions[inv.id].failure_probability*100).toFixed(0)}% risk
                            </div>
                          )}
                        </div>
                      ) : '—'}
                    </td>
                    <td style={styles.td}>
                      <div style={{ display:'flex', gap:'6px', flexWrap:'wrap' }}>
                        <button style={styles.btnPurple} onClick={() => handlePredict(inv.id)} disabled={predLoading[inv.id]}>
                          {predLoading[inv.id] ? '⏳' : '🤖 AI'}
                        </button>
                        {inv.status !== 'PAID' && (
                          <button style={styles.btnGreen} onClick={() => handleMarkPaid(inv.id, inv.invoiceNumber)}>
                            ✅ Pay
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </div>
  );
}

const styles = {
  page: { padding:'32px', position:'relative' },
  header: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px' },
  title: { fontSize:'28px', fontWeight:'800', color:'#0f172a', margin:0 },
  subtitle: { color:'#64748b', margin:'4px 0 0', fontSize:'14px' },
  cardRow: { display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'16px', marginBottom:'24px' },
  miniCard: { background:'white', borderRadius:'12px', padding:'20px', boxShadow:'0 1px 3px rgba(0,0,0,0.08)' },
  tabs: { display:'flex', gap:'8px', marginBottom:'20px', flexWrap:'wrap' },
  tab: { padding:'8px 18px', borderRadius:'20px', border:'2px solid #e2e8f0', background:'white', color:'#64748b', fontSize:'13px', fontWeight:'600', cursor:'pointer' },
  tabActive: { background:'#6366f1', color:'white', border:'2px solid #6366f1' },
  tableBox: { background:'white', borderRadius:'16px', overflow:'auto', boxShadow:'0 1px 3px rgba(0,0,0,0.08)' },
  table: { width:'100%', borderCollapse:'collapse', fontSize:'13px' },
  th: { padding:'14px 16px', textAlign:'left', fontSize:'11px', fontWeight:'700', color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.5px', borderBottom:'1px solid #f1f5f9' },
  tr: { borderBottom:'1px solid #f1f5f9', background:'white', transition:'background 0.15s' },
  td: { padding:'14px 16px', color:'#334155' },
  btnPurple: { background:'#ede9fe', color:'#6d28d9', border:'none', padding:'6px 12px', borderRadius:'8px', fontSize:'12px', fontWeight:'600', cursor:'pointer' },
  btnGreen: { background:'#d1fae5', color:'#065f46', border:'none', padding:'6px 12px', borderRadius:'8px', fontSize:'12px', fontWeight:'600', cursor:'pointer' },
  toast: { position:'fixed', top:'20px', right:'20px', background:'#0f172a', color:'white', padding:'14px 20px', borderRadius:'12px', fontSize:'14px', fontWeight:'600', zIndex:9999, boxShadow:'0 8px 30px rgba(0,0,0,0.2)' },
  empty: { textAlign:'center', color:'#94a3b8', padding:'40px', fontSize:'15px' }
};