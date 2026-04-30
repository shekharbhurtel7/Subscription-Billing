import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/api';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) { setError('Please fill all fields'); return; }
    setLoading(true); setError('');
    try {
      const res = await login(form);
      localStorage.setItem('token', res.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid username or password');
    } finally { setLoading(false); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.left}>
        <div style={styles.brand}>
          <div style={styles.logo}>⚡</div>
          <h1 style={styles.brandName}>BillFlow AI</h1>
          <p style={styles.brandSub}>Intelligent Subscription Billing Platform</p>
        </div>
        <div style={styles.features}>
          {['🤖 AI-powered churn prediction','📊 Real-time revenue analytics','🔄 Automated recurring billing','🛡️ Secure JWT authentication'].map(f => (
            <div key={f} style={styles.featureItem}>{f}</div>
          ))}
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.card}>
          <h2 style={styles.title}>Welcome back</h2>
          <p style={styles.subtitle}>Sign in to your dashboard</p>

          {error && <div style={styles.error}>⚠️ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={styles.field}>
              <label style={styles.label}>Username</label>
              <input
                style={styles.input}
                placeholder="Enter your username"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Password</label>
              <input
                style={styles.input}
                type="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <button style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }} type="submit" disabled={loading}>
              {loading ? '⏳ Signing in...' : 'Sign In →'}
            </button>
          </form>

          <div style={styles.hint}>
            <b>First time?</b> Register via Postman:<br />
            POST /api/auth/register → {"{"}"username":"admin","password":"admin123","role":"ADMIN"{"}"}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { display:'flex', height:'100vh', fontFamily:"'Segoe UI', sans-serif" },
  left: { flex:1, background:'linear-gradient(135deg, #0f0c29, #302b63, #24243e)', display:'flex', flexDirection:'column', justifyContent:'center', padding:'60px', color:'white' },
  brand: { marginBottom:'50px' },
  logo: { fontSize:'50px', marginBottom:'12px' },
  brandName: { fontSize:'36px', fontWeight:'800', margin:'0 0 8px', letterSpacing:'-1px' },
  brandSub: { fontSize:'16px', opacity:0.7, margin:0 },
  features: { display:'flex', flexDirection:'column', gap:'16px' },
  featureItem: { fontSize:'15px', opacity:0.85, padding:'12px 16px', background:'rgba(255,255,255,0.08)', borderRadius:'10px', backdropFilter:'blur(10px)' },
  right: { flex:1, display:'flex', alignItems:'center', justifyContent:'center', background:'#f8fafc' },
  card: { background:'white', borderRadius:'20px', padding:'48px', width:'100%', maxWidth:'420px', boxShadow:'0 20px 60px rgba(0,0,0,0.1)' },
  title: { fontSize:'28px', fontWeight:'800', color:'#0f172a', margin:'0 0 8px' },
  subtitle: { color:'#64748b', margin:'0 0 32px', fontSize:'15px' },
  error: { background:'#fef2f2', color:'#dc2626', padding:'12px 16px', borderRadius:'10px', marginBottom:'20px', fontSize:'14px' },
  field: { marginBottom:'20px' },
  label: { display:'block', fontSize:'13px', fontWeight:'600', color:'#374151', marginBottom:'8px', textTransform:'uppercase', letterSpacing:'0.5px' },
  input: { width:'100%', padding:'12px 16px', border:'2px solid #e2e8f0', borderRadius:'10px', fontSize:'15px', outline:'none', boxSizing:'border-box', transition:'border-color 0.2s', fontFamily:'inherit' },
  btn: { width:'100%', padding:'14px', background:'linear-gradient(135deg, #6366f1, #8b5cf6)', color:'white', border:'none', borderRadius:'10px', fontSize:'16px', fontWeight:'700', cursor:'pointer', marginTop:'8px', letterSpacing:'0.3px' },
  hint: { marginTop:'24px', padding:'14px', background:'#f1f5f9', borderRadius:'10px', fontSize:'12px', color:'#64748b', lineHeight:'1.7' }
};