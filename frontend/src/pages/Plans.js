import React, { useEffect, useState } from 'react';
import { getPlans, createPlan, deletePlan } from '../api/api';

export default function Plans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:'', price:'', billingCycle:'MONTHLY', features:'' });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const load = async () => {
    setLoading(true);
    try { const res = await getPlans(); setPlans(res.data); }
    catch { showToast('❌ Failed to load plans'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) { showToast('❌ Name and Price are required'); return; }
    setSubmitting(true);
    try {
      await createPlan({ ...form, price: parseFloat(form.price), isActive: true });
      setForm({ name:'', price:'', billingCycle:'MONTHLY', features:'' });
      setShowForm(false);
      await load();
      showToast('✅ Plan created!');
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Failed to create plan'));
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete plan "${name}"?`)) return;
    try { await deletePlan(id); await load(); showToast('✅ Plan deleted'); }
    catch { showToast('❌ Failed to delete (plan may be in use)'); }
  };

  const colors = ['#6366f1','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4'];

  return (
    <div style={styles.page}>
      {toast && <div style={styles.toast}>{toast}</div>}

      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Plans</h1>
          <p style={styles.subtitle}>{plans.length} subscription plans</p>
        </div>
        <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Create Plan'}
        </button>
      </div>

      {showForm && (
        <div style={styles.formBox}>
          <h3 style={styles.formTitle}>Create New Plan</h3>
          <form onSubmit={handleAdd} style={styles.form}>
            <input style={styles.input} placeholder="Plan Name (e.g. PRO) *" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} />
            <input style={styles.input} placeholder="Price in ₹ *" type="number" value={form.price}
              onChange={e => setForm({ ...form, price: e.target.value })} />
            <select style={styles.input} value={form.billingCycle}
              onChange={e => setForm({ ...form, billingCycle: e.target.value })}>
              <option value="MONTHLY">Monthly</option>
              <option value="YEARLY">Yearly</option>
            </select>
            <input style={styles.input} placeholder="Features (e.g. 5 users, 10GB)" value={form.features}
              onChange={e => setForm({ ...form, features: e.target.value })} />
            <button style={styles.addBtn} type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Plan'}
            </button>
          </form>
        </div>
      )}

      {loading ? <p style={styles.empty}>Loading plans...</p> :
        plans.length === 0 ? <p style={styles.empty}>No plans yet. Create one above!</p> : (
          <div style={styles.grid}>
            {plans.map((p, i) => (
              <div key={p.id} style={{ ...styles.planCard, borderTop: `4px solid ${colors[i % colors.length]}` }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'16px' }}>
                  <div>
                    <h3 style={{ margin:0, fontSize:'20px', fontWeight:'800', color:'#0f172a' }}>{p.name}</h3>
                    <span style={{ fontSize:'12px', color: colors[i % colors.length], fontWeight:'700', textTransform:'uppercase' }}>{p.billingCycle}</span>
                  </div>
                  <span style={{ ...styles.activePill, background: p.isActive ? '#d1fae5' : '#fee2e2', color: p.isActive ? '#065f46' : '#991b1b' }}>
                    {p.isActive ? '✓ Active' : 'Inactive'}
                  </span>
                </div>
                <div style={{ marginBottom:'20px' }}>
                  <span style={{ fontSize:'36px', fontWeight:'900', color: colors[i % colors.length] }}>₹{p.price}</span>
                  <span style={{ color:'#94a3b8', fontSize:'14px' }}>/{p.billingCycle === 'MONTHLY' ? 'mo' : 'yr'}</span>
                </div>
                {p.features && <p style={{ color:'#64748b', fontSize:'13px', marginBottom:'20px', lineHeight:'1.6' }}>{p.features}</p>}
                <button style={styles.deleteBtn} onClick={() => handleDelete(p.id, p.name)}>🗑 Delete Plan</button>
              </div>
            ))}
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
  input: { padding:'11px 16px', border:'2px solid #e2e8f0', borderRadius:'10px', fontSize:'14px', outline:'none', flex:1, minWidth:'160px', fontFamily:'inherit', background:'white' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:'20px' },
  planCard: { background:'white', borderRadius:'16px', padding:'24px', boxShadow:'0 1px 3px rgba(0,0,0,0.08)' },
  activePill: { padding:'4px 10px', borderRadius:'20px', fontSize:'11px', fontWeight:'700' },
  deleteBtn: { background:'#fee2e2', color:'#dc2626', border:'none', padding:'8px 14px', borderRadius:'8px', fontSize:'12px', fontWeight:'600', cursor:'pointer', width:'100%' },
  toast: { position:'fixed', top:'20px', right:'20px', background:'#0f172a', color:'white', padding:'14px 20px', borderRadius:'12px', fontSize:'14px', fontWeight:'600', zIndex:9999 },
  empty: { textAlign:'center', color:'#94a3b8', padding:'40px', fontSize:'15px' }
};