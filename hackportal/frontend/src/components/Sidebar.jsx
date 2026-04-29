import React from 'react'

const NAV = [
  { id:'dashboard', label:'Dashboard', icon:'⊞' },
  { id:'competitions', label:'Competitions', icon:'🏆' },
  { id:'teams', label:'My Teams', icon:'👥' },
  { id:'results', label:'Results', icon:'🥇' },
  { id:'leaderboard', label:'Leaderboard', icon:'📈' },
]

const ADMIN_NAV = [
  { id:'dashboard', label:'Dashboard', icon:'⊞' },
  { id:'competitions', label:'Competitions', icon:'🏆' },
  { id:'manage', label:'Manage', icon:'⚙️' },
  { id:'leaderboard', label:'Leaderboard', icon:'📈' },
]

export default function Sidebar({ user, page, setPage, onLogout }) {
  const nav = user?.role === 'admin' ? ADMIN_NAV : NAV
  const initials = user?.name?.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()

  return (
    <div style={styles.sidebar}>
      <div style={styles.logo}>
        <div style={styles.logoMark}>⚡</div>
        <span style={styles.logoText}>HackPortal</span>
      </div>

      <nav style={styles.nav}>
        {nav.map(item => (
          <button key={item.id} onClick={() => setPage(item.id)}
            style={{ ...styles.navItem, ...(page===item.id ? styles.navActive : {}) }}>
            <span style={styles.navIcon}>{item.icon}</span>
            <span style={styles.navLabel}>{item.label}</span>
            {page===item.id && <div style={styles.activeBar}/>}
          </button>
        ))}
      </nav>

      <div style={styles.bottom}>
        {user?.role === 'admin' && (
          <div style={styles.adminBadge}>
            <span>👑</span> Admin Mode
          </div>
        )}
        <div style={styles.userCard}>
          <div style={{ ...styles.avatar, background: user?.avatar_color || '#7c6ff7' }}>
            {initials}
          </div>
          <div style={styles.userInfo}>
            <span style={styles.userName}>{user?.name}</span>
            <span style={styles.userRole}>{user?.role}</span>
          </div>
          <button onClick={onLogout} style={styles.logoutBtn} title="Logout">⏻</button>
        </div>
      </div>
    </div>
  )
}

const styles = {
  sidebar: { width:220, flexShrink:0, background:'var(--bg2)', borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', padding:'24px 0', height:'100vh', position:'sticky', top:0 },
  logo: { display:'flex', alignItems:'center', gap:8, padding:'0 20px 28px' },
  logoMark: { fontSize:20, background:'var(--accent)', borderRadius:8, width:34, height:34, display:'flex', alignItems:'center', justifyContent:'center' },
  logoText: { fontFamily:'Syne', fontWeight:800, fontSize:18, color:'var(--text)' },
  nav: { flex:1, display:'flex', flexDirection:'column', gap:2, padding:'0 12px' },
  navItem: { display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:10, border:'none', background:'transparent', color:'var(--muted)', cursor:'pointer', transition:'all 0.15s', textAlign:'left', width:'100%', position:'relative', fontFamily:'Space Grotesk', fontSize:14, fontWeight:500 },
  navActive: { background:'rgba(124,111,247,0.12)', color:'var(--text)' },
  activeBar: { position:'absolute', right:0, top:'50%', transform:'translateY(-50%)', width:3, height:20, background:'var(--accent)', borderRadius:'2px 0 0 2px' },
  navIcon: { fontSize:16, width:20, textAlign:'center' },
  navLabel: {},
  bottom: { padding:'0 12px', display:'flex', flexDirection:'column', gap:10 },
  adminBadge: { display:'flex', alignItems:'center', gap:6, padding:'8px 12px', background:'rgba(255,215,0,0.08)', border:'1px solid rgba(255,215,0,0.2)', borderRadius:8, fontSize:12, fontWeight:600, color:'#ffd700' },
  userCard: { display:'flex', alignItems:'center', gap:8, padding:'10px 12px', background:'var(--bg3)', borderRadius:10 },
  avatar: { width:32, height:32, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, color:'white', flexShrink:0 },
  userInfo: { flex:1, display:'flex', flexDirection:'column', overflow:'hidden' },
  userName: { fontSize:13, fontWeight:600, color:'var(--text)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' },
  userRole: { fontSize:11, color:'var(--muted)', textTransform:'capitalize' },
  logoutBtn: { background:'none', border:'none', color:'var(--muted)', cursor:'pointer', fontSize:16, padding:4, borderRadius:4, transition:'color 0.15s' },
}
