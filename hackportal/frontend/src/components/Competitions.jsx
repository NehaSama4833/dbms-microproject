import React, { useEffect, useState } from 'react'
import { api } from '../api.js'

const DOMAIN_COLORS = {
  'AI/ML': '#7c6ff7','Web Dev': '#4fd6be','Data Science': '#f7c06f',
  'Cybersecurity': '#f7796f','Blockchain': '#6ff7a8','IoT': '#f76fd4'
}
const DOMAIN_ICONS = { 'AI/ML':'🧠','Web Dev':'🌐','Data Science':'📊','Cybersecurity':'🔐','Blockchain':'⛓️','IoT':'📡' }
const MODE_ICONS = { online:'💻', offline:'🏛️', hybrid:'🔀' }
const STATUS_STYLES = {
  upcoming: { bg:'rgba(79,214,190,0.1)', color:'#4fd6be', label:'Upcoming' },
  active: { bg:'rgba(124,111,247,0.1)', color:'#7c6ff7', label:'Live 🔴' },
  completed: { bg:'rgba(136,136,170,0.1)', color:'#8888aa', label:'Completed' },
}

function CompCard({ comp, onRegister }) {
  const color = DOMAIN_COLORS[comp.domain] || '#7c6ff7'
  const icon = DOMAIN_ICONS[comp.domain] || '🏆'
  const status = STATUS_STYLES[comp.status] || STATUS_STYLES.upcoming

  return (
    <div style={{ ...styles.card, '--accent-color': color }} className="animate-in comp-card">
      <div style={{ ...styles.cardGlow, background: `radial-gradient(circle at top right, ${color}15, transparent 60%)` }}/>

      <div style={styles.cardTop}>
        <div style={{ ...styles.domainBadge, background: color+'22', color, border: `1px solid ${color}44` }}>
          {icon} {comp.domain}
        </div>
        <span style={{ ...styles.statusBadge, background: status.bg, color: status.color }}>
          {status.label}
        </span>
      </div>

      <h3 style={styles.cardTitle}>{comp.title}</h3>
      <p style={styles.cardDesc}>{comp.description}</p>

      <div style={styles.cardMeta}>
        <div style={styles.metaItem}>
          <span style={styles.metaIcon}>📅</span>
          <span>{new Date(comp.start_date).toLocaleDateString('en-IN',{month:'short',day:'numeric'})} – {new Date(comp.end_date).toLocaleDateString('en-IN',{month:'short',day:'numeric'})}</span>
        </div>
        <div style={styles.metaItem}>
          <span style={styles.metaIcon}>{MODE_ICONS[comp.mode] || '💻'}</span>
          <span style={{textTransform:'capitalize'}}>{comp.mode}</span>
        </div>
        <div style={styles.metaItem}>
          <span style={styles.metaIcon}>👥</span>
          <span>Max {comp.max_team_size}</span>
        </div>
      </div>

      <div style={styles.cardFooter}>
        <div style={{ ...styles.prize, color }}>
          <span style={styles.prizeTrophy}>🏆</span>
          <span style={styles.prizeAmount}>{comp.prize}</span>
        </div>
        {comp.status !== 'completed' && (
          <button className="btn btn-primary" style={{fontSize:13, padding:'8px 16px'}}
            onClick={() => onRegister(comp)}>
            Register Team →
          </button>
        )}
      </div>
    </div>
  )
}

function RegisterModal({ comp, onClose, onSuccess }) {
  const [teamName, setTeamName] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    if (!teamName.trim()) return setError('Team name required')
    setLoading(true); setError('')
    try {
      await api.createTeam({ name: teamName, competition_id: comp.id })
      setDone(true)
      setTimeout(() => { onSuccess(); onClose() }, 1500)
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()} className="animate-in">
        {done ? (
          <div style={styles.success}>
            <div style={styles.successIcon}>✅</div>
            <h3>Team Registered!</h3>
            <p style={{color:'var(--muted)',fontSize:14}}>You've been added as team leader</p>
          </div>
        ) : (
          <>
            <h3 style={styles.modalTitle}>Register for <span style={{color:'var(--accent)'}}>{comp.title}</span></h3>
            <p style={{color:'var(--muted)',fontSize:13,marginBottom:20}}>Create a team to participate</p>
            <label>Team Name</label>
            <input value={teamName} onChange={e=>setTeamName(e.target.value)} placeholder="e.g. NeuralNinjas" style={{marginBottom:16}} onKeyDown={e=>e.key==='Enter'&&submit()} />
            {error && <div style={styles.error}>{error}</div>}
            <div style={{display:'flex',gap:10}}>
              <button className="btn btn-ghost" onClick={onClose} style={{flex:1,justifyContent:'center'}}>Cancel</button>
              <button className="btn btn-primary" onClick={submit} disabled={loading} style={{flex:1,justifyContent:'center'}}>
                {loading ? <div className="spinner" style={{width:16,height:16}}/> : 'Create Team'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function Competitions() {
  const [comps, setComps] = useState([])
  const [loading, setLoading] = useState(true)
  const [domain, setDomain] = useState('all')
  const [status, setStatus] = useState('all')
  const [registerComp, setRegisterComp] = useState(null)

  const load = () => {
    setLoading(true)
    api.competitions({ domain, status }).then(setComps).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [domain, status])

  const domains = ['all','AI/ML','Web Dev','Data Science','Cybersecurity','Blockchain','IoT']
  const statuses = ['all','upcoming','active','completed']

  return (
    <div style={styles.wrap}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Competitions</h2>
          <p style={{color:'var(--muted)',fontSize:14}}>{comps.length} competition{comps.length!==1?'s':''} found</p>
        </div>
      </div>

      <div style={styles.filters}>
        <div style={styles.filterGroup}>
          <span style={styles.filterLabel}>Domain</span>
          <div style={styles.filterBtns}>
            {domains.map(d => (
              <button key={d} onClick={()=>setDomain(d)} style={{ ...styles.filterBtn, ...(domain===d ? styles.filterBtnActive : {}) }}>
                {DOMAIN_ICONS[d] || ''} {d}
              </button>
            ))}
          </div>
        </div>
        <div style={styles.filterGroup}>
          <span style={styles.filterLabel}>Status</span>
          <div style={styles.filterBtns}>
            {statuses.map(s => (
              <button key={s} onClick={()=>setStatus(s)} style={{ ...styles.filterBtn, ...(status===s ? styles.filterBtnActive : {}) }}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{display:'flex',justifyContent:'center',padding:80}}><div className="spinner"/></div>
      ) : comps.length === 0 ? (
        <div style={styles.empty}>
          <div style={{fontSize:48}}>🔍</div>
          <h3>No competitions found</h3>
          <p style={{color:'var(--muted)'}}>Try different filters</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {comps.map((c,i) => <CompCard key={c.id} comp={c} onRegister={setRegisterComp}/>)}
        </div>
      )}

      {registerComp && (
        <RegisterModal comp={registerComp} onClose={()=>setRegisterComp(null)} onSuccess={load}/>
      )}
    </div>
  )
}

const styles = {
  wrap: { padding:'32px', maxWidth:1200, margin:'0 auto' },
  header: { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24 },
  title: { fontSize:26, fontWeight:800, marginBottom:4 },
  filters: { display:'flex', flexDirection:'column', gap:12, marginBottom:28, background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:14, padding:16 },
  filterGroup: { display:'flex', alignItems:'center', gap:12, flexWrap:'wrap' },
  filterLabel: { fontSize:11, color:'var(--muted)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.5px', minWidth:52 },
  filterBtns: { display:'flex', gap:6, flexWrap:'wrap' },
  filterBtn: { padding:'5px 12px', borderRadius:20, border:'1px solid var(--border)', background:'transparent', color:'var(--muted)', cursor:'pointer', fontSize:12, fontFamily:'Space Grotesk', fontWeight:500, transition:'all 0.15s', textTransform:'capitalize' },
  filterBtnActive: { background:'rgba(124,111,247,0.15)', color:'var(--text)', borderColor:'var(--accent)' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(340px,1fr))', gap:20 },
  card: { background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:18, padding:22, position:'relative', overflow:'hidden', transition:'transform 0.2s, border-color 0.2s', cursor:'default' },
  cardGlow: { position:'absolute', inset:0, pointerEvents:'none' },
  cardTop: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 },
  domainBadge: { display:'inline-flex', alignItems:'center', gap:6, padding:'5px 10px', borderRadius:20, fontSize:12, fontWeight:600 },
  statusBadge: { padding:'4px 10px', borderRadius:20, fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.5px' },
  cardTitle: { fontFamily:'Syne', fontSize:17, fontWeight:800, marginBottom:8, lineHeight:1.3 },
  cardDesc: { fontSize:13, color:'var(--muted)', lineHeight:1.5, marginBottom:16, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' },
  cardMeta: { display:'flex', gap:14, marginBottom:16, flexWrap:'wrap' },
  metaItem: { display:'flex', alignItems:'center', gap:4, fontSize:12, color:'var(--muted)' },
  metaIcon: { fontSize:13 },
  cardFooter: { display:'flex', justifyContent:'space-between', alignItems:'center', paddingTop:14, borderTop:'1px solid var(--border)' },
  prize: { display:'flex', alignItems:'center', gap:6 },
  prizeTrophy: { fontSize:14 },
  prizeAmount: { fontFamily:'Syne', fontWeight:800, fontSize:16 },
  overlay: { position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, backdropFilter:'blur(4px)' },
  modal: { background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:20, padding:28, width:380, maxWidth:'90vw' },
  modalTitle: { fontFamily:'Syne', fontSize:18, fontWeight:800, marginBottom:6 },
  error: { background:'rgba(247,121,111,0.1)', border:'1px solid rgba(247,121,111,0.3)', color:'var(--red)', borderRadius:8, padding:'8px 12px', fontSize:13, marginBottom:12 },
  success: { textAlign:'center', padding:'20px 0' },
  successIcon: { fontSize:48, marginBottom:12 },
  empty: { textAlign:'center', padding:80, display:'flex', flexDirection:'column', alignItems:'center', gap:12 },
}
