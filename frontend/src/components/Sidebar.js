import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/dashboard',     icon: '📊', label: 'Dashboard' },
  { path: '/customers',     icon: '👥', label: 'Customers' },
  { path: '/plans',         icon: '📦', label: 'Plans' },
  { path: '/subscriptions', icon: '🔄', label: 'Subscriptions' },
  { path: '/invoices',      icon: '🧾', label: 'Invoices' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div style={styles.sidebar}>
      <div style={styles.logo}>
        <span style={styles.logoIcon}>⚡</span>
        <span style={styles.logoText}>BillFlow AI</span>
      </div>

      <nav style={styles.nav}>
        {navItems.map(item => {
          const active = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{ ...styles.navItem, ...(active ? styles.navActive : {}) }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
            >
              <span style={styles.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
              {active && <span style={styles.activeDot} />}
            </button>
          );
        })}
      </nav>

      <button style={styles.logoutBtn} onClick={logout}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
        🚪 Logout
      </button>
    </div>
  );
}

const styles = {
  sidebar: { width:'240px', minHeight:'100vh', background:'linear-gradient(180deg, #0f0c29 0%, #302b63 100%)', display:'flex', flexDirection:'column', padding:'24px 16px', boxSizing:'border-box', position:'fixed', top:0, left:0 },
  logo: { display:'flex', alignItems:'center', gap:'10px', padding:'8px 12px', marginBottom:'40px' },
  logoIcon: { fontSize:'28px' },
  logoText: { fontSize:'18px', fontWeight:'800', color:'white', letterSpacing:'-0.5px' },
  nav: { display:'flex', flexDirection:'column', gap:'4px', flex:1 },
  navItem: { display:'flex', alignItems:'center', gap:'12px', padding:'12px 16px', borderRadius:'12px', border:'none', background:'transparent', color:'rgba(255,255,255,0.7)', cursor:'pointer', fontSize:'14px', fontWeight:'500', textAlign:'left', width:'100%', transition:'all 0.2s', position:'relative' },
  navActive: { background:'rgba(99,102,241,0.3)', color:'white', fontWeight:'700' },
  navIcon: { fontSize:'18px', width:'22px', textAlign:'center' },
  activeDot: { width:'6px', height:'6px', background:'#6366f1', borderRadius:'50%', marginLeft:'auto' },
  logoutBtn: { display:'flex', alignItems:'center', gap:'10px', padding:'12px 16px', borderRadius:'12px', border:'none', background:'transparent', color:'rgba(255,100,100,0.8)', cursor:'pointer', fontSize:'14px', fontWeight:'600', textAlign:'left', width:'100%', transition:'all 0.2s', marginTop:'auto' }
};