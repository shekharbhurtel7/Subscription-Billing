import React, { useEffect, useState } from 'react';
import { getSubscriptions, getCustomers, getPlans, createSubscription, cancelSubscription } from '../api/api';

export default function Subscriptions() {
  const [subs, setSubs] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ customerId:'', planId:'' });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const load = async () => {
    setLoading(true);
    try {
      const [s, c, p] = await Promise.all([getSubscriptions(), getCustomers(), getPlans()]);
      setSubs(s.data); setCustomers(c.data); setPlans(p.data);
    } catch { showToast('❌ Failed to load data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.customerId || !form.planId) { showToast('❌ Select both customer and plan'); return; }
    setSubmitting(true);
    try {
      await createSubscription({
        customer: { id: parseInt(form.customerId) },
        plan: { id: parseInt(form.planId) }
      });
      setForm({ customerId:'', planId:'' });
      setShowForm(false);
      await load();
      showToast('✅ Subscription created! Invoice auto-generated.');
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Failed to create subscription'));
    } finally { setSubmitting(false); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this subscription?')) return;
    try { await cancelSubscription(id); await load(); showToast('✅ Subscription cancelled'); }
    catch { showToast('❌ Failed to cancel'); }
  };

  const statusColors = { ACTIVE:'#d1fae5', CANCELLED:'#fee2e2', EXPIRED:'#f1f5f9', PAUSED:'#fef3c7' };
  const statusText   = { ACTIVE:'#065f46', CANCELLED:'#991b1b', EXPIRED:'#64748b', PAUSED:'#92400e' };

  return (
    <div style={styles.page}>
      {toast && <div style={styles.toast}>{toast}</div>}

      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Subscriptions</h1>
          <p style={styles.subtitle}>{subs.filter(s=>s.status==='ACTIVE').length} active of {subs.length} total</p>
        </div>
        <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ New Subscription'}
        </button>
      </div>

      {showForm && (
        <div style={styles.formBox}>
          <h3 style={styles.formTitle}>Create New Subscription</h3>
          {customers.length === 0 || plans.length === 0 ? (
            <p style={{ color:'#ef4444' }}>⚠️ You need at least one Customer and one Plan before creating a subscription.</p>
          ) : (
            <form onSubmit={handleCreate} style={styles.form}>
              <select style={styles.select} value={form.customerId}
                onChange={e => setForm({ ...form, customerId: e.target.value })}>
                <option value="">Select Customer *</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.email})</option>)}
              </select>
              <select style={styles.select} value={form.planId}
                onChange={e => setForm({ ...form, planId: e.target.value })}>
                <option value="">Select Plan *</option>
                {plans.map(p => <option key={p.id} value={p.id}>{p.name} — ₹{p.price}/{p.billingCycle}</option>)}
              </select>
              <button style={styles.addBtn} type="submit" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create Subscription'}
              </button>
            </form>
          )}
        </div>
      )}

      {loading ? <p style={styles.empty}>Loading subscriptions...</p> :
        subs.length === 0 ? <p style={styles.empty}>No subscriptions yet. Create one above!</p> : (
          <div style={styles.tableBox}>
            <table style={styles.table}>
              <thead>
                <tr style={{ background:'#f8fafc' }}>
                  {['ID','Customer','Plan','Price','Billing','Status','Start Date','Next Billing','Actions'].map(h => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {subs.map(s => (
                  <tr key={s.id} style={styles.tr}
                    onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                    onMouseLeave={e => e.currentTarget.style.background = 'white'}>
                    <td style={styles.td}>#{s.id}</td>
                    <td style={styles.td}><b>{s.customer?.name || '—'}</b></td>
                    <td style={styles.td}>{s.plan?.name || '—'}</td>
                    <td style={styles.td}>₹{s.plan?.price}</td>
                    <td style={styles.td}>{s.plan?.billingCycle}</td>
                    <td style={styles.td}>
                      <span style={{ padding:'4px 12px', borderRadius:'20px', fontSize:'11px', fontWeight:'700', background: statusColors[s.status]||'#f1f5f9', color: statusText[s.status]||'#64748b' }}>
                        {s.status}
                      </span>
                    </td>
                    <td style={styles.td}>{s.startDate || '—'}</td>
                    <td style={styles.td}>{s.nextBillingDate || '—'}</td>
                    <td style={styles.td}>
                      {s.status === 'ACTIVE' && (
                        <button style={styles.cancelBtn} onClick={() => handleCancel(s.id)}>Cancel</button>
                      )}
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
  addBtn: { background:'linear-gradient(135deg, #6366f1, #8b5cf6)', color:'white', border:'none', padding:'12px 24px', borderRadius:'10px', fontSize:'14px', fontWeight:'700', cursor:'pointer' },
  formBox: { background:'white', borderRadius:'16px', padding:'28px', marginBottom:'24px', boxShadow:'0 1px 3px rgba(0,0,0,0.08)', border:'2px solid #e0e7ff' },
  formTitle: { margin:'0 0 20px', color:'#0f172a', fontSize:'16px' },
  form: { display:'flex', gap:'12px', flexWrap:'wrap', alignItems:'center' },
  select: { padding:'11px 16px', border:'2px solid #e2e8f0', borderRadius:'10px', fontSize:'14px', outline:'none', flex:1, minWidth:'200px', fontFamily:'inherit', background:'white', cursor:'pointer' },
  tableBox: { background:'white', borderRadius:'16px', overflow:'auto', boxShadow:'0 1px 3px rgba(0,0,0,0.08)' },
  table: { width:'100%', borderCollapse:'collapse', fontSize:'13px' },
  th: { padding:'14px 16px', textAlign:'left', fontSize:'11px', fontWeight:'700', color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.5px', borderBottom:'1px solid #f1f5f9' },
  tr: { borderBottom:'1px solid #f1f5f9', background:'white', transition:'background 0.15s' },
  td: { padding:'14px 16px', color:'#334155' },
  cancelBtn: { background:'#fee2e2', color:'#dc2626', border:'none', padding:'6px 14px', borderRadius:'8px', fontSize:'12px', fontWeight:'600', cursor:'pointer' },
  toast: { position:'fixed', top:'20px', right:'20px', background:'#0f172a', color:'white', padding:'14px 20px', borderRadius:'12px', fontSize:'14px', fontWeight:'600', zIndex:9999 },
  empty: { textAlign:'center', color:'#94a3b8', padding:'40px', fontSize:'15px' }
};