import React, { useEffect, useState } from 'react';
import { getCustomers, createCustomer, deleteCustomer, predictChurn } from '../api/api';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:'', email:'', phone:'' });
  const [submitting, setSubmitting] = useState(false);
  const [churnData, setChurnData] = useState({});
  const [churnLoading, setChurnLoading] = useState({});
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const load = async () => {
    setLoading(true);
    try {
      const res = await getCustomers();
      setCustomers(res.data);
    }
    catch {
      showToast('❌ Failed to load customers');
    }
    finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email) {
      showToast('❌ Name and Email are required');
      return;
    }
    setSubmitting(true);
    try {
      await createCustomer(form);
      setForm({ name:'', email:'', phone:'' });
      setShowForm(false);
      await load();
      showToast('✅ Customer added successfully!');
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Failed to add customer'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete customer "${name}"?`)) return;
    try {
      await deleteCustomer(id);
      await load();
      showToast('✅ Customer deleted');
    } catch {
      showToast('❌ Failed to delete customer');
    }
  };

  const handleChurn = async (id) => {
    setChurnLoading(prev => ({ ...prev, [id]: true }));
    try {
      const res = await predictChurn(id);
      setChurnData(prev => ({ ...prev, [id]: res.data }));
    } catch {
      setChurnData(prev => ({
        ...prev,
        [id]: { churn_risk: 'AI Offline', churn_probability: null }
      }));
    } finally {
      setChurnLoading(prev => ({ ...prev, [id]: false }));
    }
  };

  const filtered = customers.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={styles.page}>
      {toast && <div style={styles.toast}>{toast}</div>}

      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Customers</h1>
          <p style={styles.subtitle}>{customers.length} total customers</p>
        </div>
        <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add Customer'}
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div style={styles.formBox}>
          <h3 style={styles.formTitle}>Add New Customer</h3>
          <form onSubmit={handleAdd} style={styles.form}>
            <input style={styles.input} placeholder="Full Name *" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} />
            <input style={styles.input} placeholder="Email Address *" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} />
            <input style={styles.input} placeholder="Phone Number" value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })} />
            <button style={{ ...styles.addBtn, opacity: submitting ? 0.7 : 1 }} type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Customer'}
            </button>
          </form>
        </div>
      )}

      {/* Search */}
      <input style={styles.search} placeholder="🔍 Search by name or email..."
        value={search} onChange={e => setSearch(e.target.value)} />

      {/* Table */}
      {loading ? <p style={styles.empty}>Loading customers...</p> : filtered.length === 0 ? (
        <p style={styles.empty}>No customers found. Click "+ Add Customer" to add one.</p>
      ) : (
        <div style={styles.tableBox}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                {['ID','Name','Email','Phone','Status','Churn Risk','Actions'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => {
                const isActive = c.status === 'ACTIVE';
                const isChurned = c.status === 'CHURNED';

                return (
                  <tr key={c.id} style={styles.tr}
                    onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                    onMouseLeave={e => e.currentTarget.style.background = 'white'}>

                    <td style={styles.td}>#{c.id}</td>
                    <td style={styles.td}><b style={{ color:'#0f172a' }}>{c.name}</b></td>
                    <td style={styles.td}>{c.email}</td>
                    <td style={styles.td}>{c.phone || '—'}</td>

                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.pill,
                          background: isActive ? '#d1fae5' : isChurned ? '#fee2e2' : '#f1f5f9',
                          color: isActive ? '#065f46' : '#991b1b'
                        }}
                      >
                        {c.status}
                      </span>
                    </td>

                    <td style={styles.td}>
                      {churnData[c.id] ? (
                        <span style={{
                          fontWeight:'700',
                          color: (churnData[c.id].churn_probability || 0) > 0.5 ? '#ef4444' : '#10b981'
                        }}>
                          {churnData[c.id].churn_risk}
                          {churnData[c.id].churn_probability != null
                            ? ` (${(churnData[c.id].churn_probability * 100).toFixed(0)}%)`
                            : ''}
                        </span>
                      ) : '—'}
                    </td>

                    <td style={styles.td}>
                      <button style={styles.btnPurple} onClick={() => handleChurn(c.id)} disabled={churnLoading[c.id]}>
                        {churnLoading[c.id] ? '⏳' : '🤖 Predict'}
                      </button>
                      <button style={styles.btnRed} onClick={() => handleDelete(c.id, c.name)}>
                        🗑 Delete
                      </button>
                    </td>

                  </tr>
                );
              })}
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
  input: { padding:'11px 16px', border:'2px solid #e2e8f0', borderRadius:'10px', fontSize:'14px', outline:'none', flex:1, minWidth:'180px', fontFamily:'inherit' },
  search: { width:'100%', padding:'12px 16px', border:'2px solid #e2e8f0', borderRadius:'10px', fontSize:'14px', outline:'none', marginBottom:'16px', boxSizing:'border-box', fontFamily:'inherit' },
  tableBox: { background:'white', borderRadius:'16px', overflow:'hidden', boxShadow:'0 1px 3px rgba(0,0,0,0.08)' },
  table: { width:'100%', borderCollapse:'collapse' },
  thead: { background:'#f8fafc' },
  th: { padding:'14px 16px', textAlign:'left', fontSize:'11px', fontWeight:'700', color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.5px', borderBottom:'1px solid #f1f5f9' },
  tr: { borderBottom:'1px solid #f1f5f9', transition:'background 0.15s', background:'white' },
  td: { padding:'14px 16px', fontSize:'13px', color:'#334155' },
  pill: { padding:'4px 12px', borderRadius:'20px', fontSize:'11px', fontWeight:'700' },
  btnPurple: { background:'#ede9fe', color:'#6d28d9', border:'none', padding:'6px 12px', borderRadius:'8px', fontSize:'12px', fontWeight:'600', cursor:'pointer', marginRight:'6px' },
  btnRed: { background:'#fee2e2', color:'#dc2626', border:'none', padding:'6px 12px', borderRadius:'8px', fontSize:'12px', fontWeight:'600', cursor:'pointer' },
  toast: { position:'fixed', top:'20px', right:'20px', background:'#0f172a', color:'white', padding:'14px 20px', borderRadius:'12px', fontSize:'14px', fontWeight:'600', zIndex:9999 },
  empty: { textAlign:'center', color:'#94a3b8', padding:'40px', fontSize:'15px' }
};