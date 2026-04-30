import React, { useEffect, useState } from 'react';
import { getCustomers, getSubscriptions, getInvoices } from '../api/api';

const StatCard = ({ icon, label, value, color, sub }) => (
  <div style={{ ...styles.card, borderTop: `4px solid ${color}` }}>
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
      <div>
        <p style={styles.cardLabel}>{label}</p>
        <h2 style={{ ...styles.cardValue, color }}>{value}</h2>
        {sub && <p style={styles.cardSub}>{sub}</p>}
      </div>
      <div style={{ ...styles.cardIcon, background: color + '20', color }}>{icon}</div>
    </div>
  </div>
);

const SimpleBar = ({ data, maxVal }) => (
  <div style={{ display:'flex', alignItems:'flex-end', gap:'12px', height:'120px', padding:'10px 0' }}>
    {data.map((item, i) => (
      <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:'6px' }}>
        <span style={{ fontSize:'11px', color:'#6366f1', fontWeight:'700' }}>{item.value}</span>
        <div style={{ width:'100%', background: item.color, borderRadius:'6px 6px 0 0', height:`${(item.value / (maxVal || 1)) * 100}px`, minHeight:'4px', transition:'height 0.5s ease' }} />
        <span style={{ fontSize:'10px', color:'#94a3b8', textAlign:'center', lineHeight:'1.2' }}>{item.label}</span>
      </div>
    ))}
  </div>
);

export default function Dashboard() {
  const [data, setData] = useState({ customers:[], subscriptions:[], invoices:[] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [c, s, i] = await Promise.all([getCustomers(), getSubscriptions(), getInvoices()]);
        setData({ customers: c.data, subscriptions: s.data, invoices: i.data });
      } catch (err) {
        setError('Could not load data. Make sure Spring Boot is running on port 8081.');
      } finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <div style={styles.center}><div style={styles.spinner} />Loading dashboard...</div>;
  if (error) return <div style={styles.errorBox}>⚠️ {error}</div>;

  const { customers, subscriptions, invoices } = data;
  const revenue = invoices.filter(i => i.status === 'PAID').reduce((s, i) => s + i.amount, 0);
  const pending = invoices.filter(i => i.status === 'PENDING').length;
  const failed = invoices.filter(i => i.status === 'FAILED').length;
  const activeSubCount = subscriptions.filter(s => s.status === 'ACTIVE').length;
  const churnedCount = customers.filter(c => c.status === 'CHURNED').length;

  const statusGroups = ['ACTIVE','PENDING','FAILED','OVERDUE'].map(s => ({
    label: s, value: invoices.filter(i => i.status === s).length,
    color: {ACTIVE:'#4ade80',PENDING:'#facc15',FAILED:'#f87171',OVERDUE:'#fb923c'}[s]
  }));

  const maxBar = Math.max(...statusGroups.map(s => s.value), 1);

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.pageTitle}>Dashboard</h1>
          <p style={styles.pageSubtitle}>Welcome back! Here's what's happening.</p>
        </div>
        <div style={styles.badge}>🟢 Live</div>
      </div>

      {/* Stat Cards */}
      <div style={styles.grid4}>
        <StatCard icon="👥" label="Total Customers" value={customers.length} color="#6366f1" sub={`${churnedCount} churned`} />
        <StatCard icon="🔄" label="Active Subscriptions" value={activeSubCount} color="#10b981" sub={`of ${subscriptions.length} total`} />
        <StatCard icon="💰" label="Total Revenue" value={`₹${revenue.toLocaleString()}`} color="#f59e0b" sub="Paid invoices" />
        <StatCard icon="🧾" label="Pending Invoices" value={pending} color="#ef4444" sub={`${failed} failed`} />
      </div>

      {/* Charts Row */}
      <div style={styles.grid2}>
        <div style={styles.chartBox}>
          <h3 style={styles.chartTitle}>📊 Invoice Status Breakdown</h3>
          <SimpleBar data={statusGroups} maxVal={maxBar} />
        </div>

        <div style={styles.chartBox}>
          <h3 style={styles.chartTitle}>📋 Recent Invoices</h3>
          {invoices.length === 0 ? <p style={styles.empty}>No invoices yet</p> : (
            <table style={styles.table}>
              <thead><tr>{['Invoice #','Amount','Status'].map(h=><th key={h} style={styles.th}>{h}</th>)}</tr></thead>
              <tbody>
                {invoices.slice(0,5).map(inv => (
                  <tr key={inv.id}>
                    <td style={styles.td}>{inv.invoiceNumber}</td>
                    <td style={styles.td}>₹{inv.amount}</td>
                    <td style={styles.td}><span style={{...styles.badge2, background: {PAID:'#d1fae5',PENDING:'#fef3c7',FAILED:'#fee2e2',OVERDUE:'#ffedd5'}[inv.status]||'#f1f5f9', color:{PAID:'#065f46',PENDING:'#92400e',FAILED:'#991b1b',OVERDUE:'#9a3412'}[inv.status]||'#334155'}}>{inv.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Recent Customers */}
      <div style={styles.chartBox}>
        <h3 style={styles.chartTitle}>👥 Recent Customers</h3>
        {customers.length === 0 ? <p style={styles.empty}>No customers yet. Go to Customers page to add one.</p> : (
          <table style={{ ...styles.table, width:'100%' }}>
            <thead><tr>{['ID','Name','Email','Phone','Status'].map(h=><th key={h} style={styles.th}>{h}</th>)}</tr></thead>
            <tbody>
              {customers.slice(0,5).map(c => (
                <tr key={c.id} style={{ borderBottom:'1px solid #f1f5f9' }}>
                  <td style={styles.td}>#{c.id}</td>
                  <td style={styles.td}><b>{c.name}</b></td>
                  <td style={styles.td}>{c.email}</td>
                  <td style={styles.td}>{c.phone}</td>
                  <td style={styles.td}><span style={{...styles.badge2, background: c.status==='ACTIVE'?'#d1fae5':'#fee2e2', color: c.status==='ACTIVE'?'#065f46':'#991b1b'}}>{c.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { padding:'32px' },
  header: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'32px' },
  pageTitle: { fontSize:'28px', fontWeight:'800', color:'#0f172a', margin:0 },
  pageSubtitle: { color:'#64748b', margin:'4px 0 0', fontSize:'14px' },
  badge: { background:'#d1fae5', color:'#065f46', padding:'6px 14px', borderRadius:'20px', fontSize:'13px', fontWeight:'600' },
  grid4: { display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'20px', marginBottom:'24px' },
  grid2: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px', marginBottom:'24px' },
  card: { background:'white', borderRadius:'16px', padding:'24px', boxShadow:'0 1px 3px rgba(0,0,0,0.08)', transition:'transform 0.2s', cursor:'default' },
  cardLabel: { color:'#64748b', fontSize:'13px', fontWeight:'600', textTransform:'uppercase', letterSpacing:'0.5px', margin:'0 0 8px' },
  cardValue: { fontSize:'28px', fontWeight:'800', margin:'0 0 4px' },
  cardSub: { color:'#94a3b8', fontSize:'12px', margin:0 },
  cardIcon: { width:'48px', height:'48px', borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'22px' },
  chartBox: { background:'white', borderRadius:'16px', padding:'24px', boxShadow:'0 1px 3px rgba(0,0,0,0.08)' },
  chartTitle: { fontSize:'15px', fontWeight:'700', color:'#0f172a', margin:'0 0 16px' },
  table: { borderCollapse:'collapse', fontSize:'13px' },
  th: { textAlign:'left', padding:'8px 12px', color:'#94a3b8', fontWeight:'600', fontSize:'11px', textTransform:'uppercase', borderBottom:'1px solid #f1f5f9' },
  td: { padding:'10px 12px', color:'#334155' },
  badge2: { padding:'3px 10px', borderRadius:'20px', fontSize:'11px', fontWeight:'600' },
  center: { display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', gap:'12px', color:'#64748b', fontSize:'16px' },
  spinner: { width:'24px', height:'24px', border:'3px solid #e2e8f0', borderTop:'3px solid #6366f1', borderRadius:'50%', animation:'spin 0.8s linear infinite' },
  errorBox: { margin:'32px', padding:'20px', background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'12px', color:'#dc2626', fontSize:'14px' },
  empty: { color:'#94a3b8', fontSize:'14px', textAlign:'center', padding:'20px' }
};