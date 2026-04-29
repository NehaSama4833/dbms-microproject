import React, { useState } from 'react'
import { api } from '../api.js'

const DEMO = {
  student: { email: 'arjun@hack.com', password: 'pass123' },
  admin: { email: 'admin@hack.com', password: 'admin123' },
}

const DOMAIN_ICONS = { 'AI/ML':'🧠', 'Web Dev':'🌐', 'Data Science':'📊', 'Cybersecurity':'🔐', 'Blockchain':'⛓️', 'IoT':'📡' }

export default function Login({ onLogin }) {
  const [role, setRole] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const fillDemo = (r) => {
    setRole(r)
    setEmail(DEMO[r].email)
    setPassword(DEMO[r].password)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await api.login(email, password)
      localStorage.setItem('hp_token', res.token)
      onLogin(res.user)
    } catch (err) {
      setError(err.message)
    } finally { setLoading(false) }
  }

  return (
    <div style={styles.wrap}>
      <div style={styles.bg}>
        {[...Array(20)].map((_,i) => (
          <div key={i} style={{
            position:'absolute', borderRadius:'50%',
            width: 2+Math.random()*4, height: 2+Math.random()*4,
            background: `rgba(124,111,247,${0.2+Math.random()*0.4})`,
            left: `${Math.random()*100}%`, top: `${Math.random()*100}%`,
            animation: `pulse ${2+Math.random()*3}s ease-in-out infinite`,
            animationDelay: `${Math.random()*2}s`
          }}/>
        ))}
        <div style={styles.gridLines}/>
      </div>

      <div style={styles.box} className="animate-in">
        <div style={styles.logo}>
          <div style={styles.logoIcon}>⚡</div>
          <span style={styles.logoText}>HackPortal</span>
        </div>
        <p style={styles.subtitle}>Competition Management Platform</p>

        <div style={styles.roleRow}>
          {['student','admin'].map(r => (
            <button key={r} onClick={() => fillDemo(r)} style={{
              ...styles.roleCard,
              ...(role===r ? styles.roleActive : {}),
            }}>
              <span style={styles.roleEmoji}>{r==='student' ? '🎓' : '👑'}</span>
              <span style={styles.roleLabel}>{r==='student' ? 'Student' : 'Admin'}</span>
              <span style={styles.roleHint}>Demo login</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div>
            <label>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter email" required />
          </div>
          <div>
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" required />
          </div>
          {error && <div style={styles.error}>{error}</div>}
          <button type="submit" className="btn btn-primary" style={{width:'100%', justifyContent:'center', padding:'13px'}} disabled={loading}>
            {loading ? <div className="spinner" style={{width:18,height:18}}/> : '→ Sign In'}
          </button>
        </form>

        <div style={styles.hint}>
          <span style={{color:'var(--muted)',fontSize:12}}>Demo credentials filled automatically when you pick a role</span>
        </div>
      </div>
    </div>
  )
}

const styles = {
  wrap: { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', position:'relative', overflow:'hidden' },
  bg: { position:'absolute', inset:0, background:'radial-gradient(ellipse at 30% 50%, rgba(124,111,247,0.1) 0%, transparent 60%), radial-gradient(ellipse at 70% 20%, rgba(79,214,190,0.07) 0%, transparent 50%)' },
  gridLines: { position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize:'60px 60px' },
  box: { position:'relative', width:'100%', maxWidth:440, padding:40, background:'rgba(17,17,24,0.95)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:24, backdropFilter:'blur(20px)' },
  logo: { display:'flex', alignItems:'center', gap:10, marginBottom:6 },
  logoIcon: { fontSize:28, background:'var(--accent)', borderRadius:10, width:44, height:44, display:'flex', alignItems:'center', justifyContent:'center' },
  logoText: { fontFamily:'Syne', fontSize:26, fontWeight:800, color:'var(--text)' },
  subtitle: { color:'var(--muted)', fontSize:14, marginBottom:28 },
  roleRow: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:28 },
  roleCard: { display:'flex', flexDirection:'column', alignItems:'center', gap:4, padding:'16px 12px', background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:12, cursor:'pointer', transition:'all 0.2s' },
  roleActive: { border:'1px solid var(--accent)', background:'rgba(124,111,247,0.1)', boxShadow:'0 0 20px rgba(124,111,247,0.2)' },
  roleEmoji: { fontSize:28 },
  roleLabel: { fontFamily:'Syne', fontWeight:700, fontSize:15, color:'var(--text)' },
  roleHint: { fontSize:11, color:'var(--muted)' },
  form: { display:'flex', flexDirection:'column', gap:16 },
  error: { background:'rgba(247,121,111,0.1)', border:'1px solid rgba(247,121,111,0.3)', color:'var(--red)', borderRadius:8, padding:'10px 14px', fontSize:13 },
  hint: { marginTop:20, textAlign:'center' },
}
