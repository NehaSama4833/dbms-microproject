import React, { useEffect, useState } from 'react'
import { api } from '../api.js'

export default function Manage() {
  const [tab, setTab] = useState('competition')
  const [comps, setComps] = useState([])
  const [teams, setTeams] = useState([])
  const [form, setForm] = useState({ title:'', domain:'AI/ML', description:'', start_date:'', end_date:'', prize:'', mode:'online', max_team_size:4 })
  const [resultForm, setResultForm] = useState({ competition_id:'', team_id:'', rank:1, prize_won:'', points:0 })
  const [msg, setMsg] = useState('')

  useEffect(() => {
    api.competitions().then(setComps)
  }, [])

  const createComp = async () => {
    try {
      await api.createCompetition(form)
      setMsg('✅ Competition created!')
      api.competitions().then(setComps)
    } catch(e) { setMsg('❌ '+e.message) }
  }

  const addResult = async () => {
    try {
      await api.addResult(resultForm)
      setMsg('✅ Result recorded!')
    } catch(e) { setMsg('❌ '+e.message) }
  }

  const updateForm = (k,v) => setForm(f => ({...f,[k]:v}))
  const updateResultForm = (k,v) => setResultForm(f => ({...f,[k]:v}))

  const domains = ['AI/ML','Web Dev','Data Science','Cybersecurity','Blockchain','IoT']

  return (
    <div style={styles.wrap}>
      <div style={styles.header}>
        <h2 style={styles.title}>Admin Panel</h2>
        <div style={styles.adminTag}>👑 Admin Only</div>
      </div>

      <div style={styles.tabs}>
        {['competition','result'].map(t => (
          <button key={t} onClick={()=>{setTab(t);setMsg('')}} style={{...styles.tab, ...(tab===t?styles.tabActive:{})}}>
            {t==='competition'?'➕ Create Competition':'📊 Record Result'}
          </button>
        ))}
      </div>

      {msg && <div style={{...styles.msg, color:msg.startsWith('✅')?'#4fd686':'var(--red)'}}>{msg}</div>}

      {tab === 'competition' && (
        <div className="card animate-in">
          <h3 style={styles.sectionTitle}>New Competition</h3>
          <div style={styles.grid2}>
            <div><label>Title</label><input value={form.title} onChange={e=>updateForm('title',e.target.value)} placeholder="HackSphere 2024"/></div>
            <div>
              <label>Domain</label>
              <select value={form.domain} onChange={e=>updateForm('domain',e.target.value)}>
                {domains.map(d=><option key={d}>{d}</option>)}
              </select>
            </div>
            <div style={{gridColumn:'span 2'}}><label>Description</label><textarea value={form.description} onChange={e=>updateForm('description',e.target.value)} rows={2} placeholder="Brief description..."/></div>
            <div><label>Start Date</label><input type="date" value={form.start_date} onChange={e=>updateForm('start_date',e.target.value)}/></div>
            <div><label>End Date</label><input type="date" value={form.end_date} onChange={e=>updateForm('end_date',e.target.value)}/></div>
            <div><label>Prize Pool</label><input value={form.prize} onChange={e=>updateForm('prize',e.target.value)} placeholder="₹1,00,000"/></div>
            <div>
              <label>Mode</label>
              <select value={form.mode} onChange={e=>updateForm('mode',e.target.value)}>
                {['online','offline','hybrid'].map(m=><option key={m}>{m}</option>)}
              </select>
            </div>
            <div><label>Max Team Size</label><input type="number" value={form.max_team_size} onChange={e=>updateForm('max_team_size',+e.target.value)} min={1} max={10}/></div>
          </div>
          <button className="btn btn-primary" onClick={createComp} style={{marginTop:16}}>Create Competition</button>
        </div>
      )}

      {tab === 'result' && (
        <div className="card animate-in">
          <h3 style={styles.sectionTitle}>Record Competition Result</h3>
          <div style={styles.grid2}>
            <div>
              <label>Competition</label>
              <select value={resultForm.competition_id} onChange={e=>updateResultForm('competition_id',e.target.value)}>
                <option value="">Select competition...</option>
                {comps.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </div>
            <div><label>Team ID</label><input value={resultForm.team_id} onChange={e=>updateResultForm('team_id',e.target.value)} placeholder="Paste team UUID"/></div>
            <div><label>Rank</label><input type="number" value={resultForm.rank} onChange={e=>updateResultForm('rank',+e.target.value)} min={1}/></div>
            <div><label>Points</label><input type="number" value={resultForm.points} onChange={e=>updateResultForm('points',+e.target.value)} min={0}/></div>
            <div><label>Prize Won</label><input value={resultForm.prize_won} onChange={e=>updateResultForm('prize_won',e.target.value)} placeholder="₹50,000"/></div>
          </div>
          <button className="btn btn-primary" onClick={addResult} style={{marginTop:16}}>Record Result</button>
        </div>
      )}

      <div className="card animate-in" style={{marginTop:24,animationDelay:'200ms'}}>
        <h3 style={styles.sectionTitle}>Competitions Overview ({comps.length})</h3>
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {comps.map(c => (
            <div key={c.id} style={styles.compRow}>
              <div style={{flex:1}}>
                <span style={styles.compTitle}>{c.title}</span>
                <span style={{fontSize:12,color:'var(--muted)',marginLeft:8}}>{c.domain}</span>
              </div>
              <span style={{...styles.statusChip, background:c.status==='active'?'rgba(124,111,247,0.15)':c.status==='completed'?'rgba(136,136,170,0.1)':'rgba(79,214,190,0.1)', color:c.status==='active'?'#7c6ff7':c.status==='completed'?'#8888aa':'#4fd6be'}}>{c.status}</span>
              <span style={{fontSize:12,color:'var(--accent)',fontWeight:700}}>{c.prize}</span>
              <code style={{fontSize:10,color:'var(--muted)',background:'var(--bg3)',padding:'2px 6px',borderRadius:4,maxWidth:180,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{c.id}</code>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const styles = {
  wrap: { padding:'32px', maxWidth:900, margin:'0 auto' },
  header: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 },
  title: { fontSize:26, fontWeight:800 },
  adminTag: { padding:'6px 14px', background:'rgba(255,215,0,0.1)', border:'1px solid rgba(255,215,0,0.3)', borderRadius:20, fontSize:13, fontWeight:700, color:'#ffd700' },
  tabs: { display:'flex', gap:8, marginBottom:20 },
  tab: { padding:'10px 20px', borderRadius:8, border:'1px solid var(--border)', background:'transparent', color:'var(--muted)', cursor:'pointer', fontFamily:'Space Grotesk', fontWeight:600, fontSize:14, transition:'all 0.15s' },
  tabActive: { background:'rgba(124,111,247,0.15)', color:'var(--text)', borderColor:'var(--accent)' },
  msg: { padding:'10px 16px', borderRadius:8, background:'var(--bg3)', marginBottom:16, fontSize:14, fontWeight:600 },
  sectionTitle: { fontSize:15, fontWeight:700, marginBottom:18 },
  grid2: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 },
  compRow: { display:'flex', alignItems:'center', gap:12, padding:'10px 12px', background:'var(--bg3)', borderRadius:8 },
  compTitle: { fontSize:13, fontWeight:600 },
  statusChip: { padding:'3px 9px', borderRadius:20, fontSize:11, fontWeight:700, textTransform:'capitalize' },
}
