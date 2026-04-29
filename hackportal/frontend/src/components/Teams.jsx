import React, { useEffect, useState } from 'react'
import { api } from '../api.js'

const DOMAIN_COLORS = {
  'AI/ML':'#7c6ff7','Web Dev':'#4fd6be','Data Science':'#f7c06f',
  'Cybersecurity':'#f7796f','Blockchain':'#6ff7a8','IoT':'#f76fd4'
}

const SKILL_COLORS = ['#7c6ff7','#4fd6be','#f7c06f','#f7796f','#6ff7a8','#f76fd4','#4fd686','#ff9f7f']

const SUGGESTED_SKILLS = ['Python','JavaScript','React','Node.js','Machine Learning','TensorFlow','PyTorch',
  'Data Science','Cybersecurity','Blockchain','Solidity','Flutter','Docker','DevOps','UI/UX','FastAPI','Go','Rust']

function MemberAvatar({ member, size=36 }) {
  const initials = member.name?.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()
  return (
    <div title={`${member.name} (${member.role})`} style={{
      width:size, height:size, borderRadius:'50%', background: member.avatar_color || '#7c6ff7',
      display:'flex', alignItems:'center', justifyContent:'center', fontSize:size*0.35,
      fontWeight:700, color:'white', border:'2px solid var(--bg2)', flexShrink:0,
      position:'relative', cursor:'default'
    }}>{initials}</div>
  )
}

function SkillChip({ skill, color, onRemove }) {
  return (
    <div style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'4px 10px', borderRadius:20, background: color+'22', border:`1px solid ${color}44`, fontSize:12, fontWeight:600, color }}>
      {skill}
      {onRemove && <button onClick={onRemove} style={{background:'none',border:'none',cursor:'pointer',color,lineHeight:1,padding:0,fontSize:14}}>×</button>}
    </div>
  )
}

export default function Teams() {
  const [teams, setTeams] = useState([])
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)
  const [newSkill, setNewSkill] = useState('')
  const [addMemberModal, setAddMemberModal] = useState(null)
  const [memberEmail, setMemberEmail] = useState('')
  const [memberMsg, setMemberMsg] = useState('')

  const load = () => {
    Promise.all([api.myTeams(), api.mySkills()])
      .then(([t,s]) => { setTeams(t); setSkills(s) })
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const addSkill = async (skill) => {
    const s = skill || newSkill.trim()
    if (!s) return
    try { await api.addSkill(s); setNewSkill(''); load() } catch(e) { alert(e.message) }
  }

  const removeSkill = async (id) => {
    await api.removeSkill(id); load()
  }

  const addMember = async () => {
    if (!memberEmail.trim()) return
    setMemberMsg('')
    try {
      await api.addMember(addMemberModal, memberEmail)
      setMemberMsg('✅ Member added!')
      setMemberEmail('')
      setTimeout(() => { setAddMemberModal(null); setMemberMsg(''); load() }, 1500)
    } catch(e) { setMemberMsg('❌ ' + e.message) }
  }

  const STATUS_COLORS = { upcoming:'#4fd6be', active:'#7c6ff7', completed:'#8888aa' }

  if (loading) return <div style={{display:'flex',justifyContent:'center',padding:80}}><div className="spinner"/></div>

  return (
    <div style={styles.wrap}>
      <h2 style={styles.title}>My Teams & Skills</h2>

      {/* Skills section */}
      <div className="card animate-in" style={{marginBottom:24}}>
        <h3 style={styles.sectionTitle}>My Skills</h3>
        <div style={styles.skillsRow}>
          {skills.length === 0 && <span style={{color:'var(--muted)',fontSize:13}}>No skills added yet</span>}
          {skills.map((s,i) => (
            <SkillChip key={s.id} skill={s.skill_name} color={SKILL_COLORS[i%SKILL_COLORS.length]} onRemove={() => removeSkill(s.id)}/>
          ))}
        </div>
        <div style={styles.addSkillRow}>
          <input value={newSkill} onChange={e=>setNewSkill(e.target.value)}
            placeholder="Add a skill..." onKeyDown={e=>e.key==='Enter'&&addSkill()}
            style={{maxWidth:220}} />
          <button className="btn btn-primary" style={{fontSize:13}} onClick={()=>addSkill()}>+ Add</button>
        </div>
        <div style={styles.suggestions}>
          <span style={{fontSize:11,color:'var(--muted)',fontWeight:600}}>QUICK ADD:</span>
          {SUGGESTED_SKILLS.filter(s => !skills.find(sk=>sk.skill_name===s)).slice(0,8).map((s,i) => (
            <button key={s} onClick={()=>addSkill(s)} style={styles.suggBtn}>{s}</button>
          ))}
        </div>
      </div>

      {/* Teams */}
      <h3 style={{...styles.sectionTitle, marginBottom:16}}>My Teams ({teams.length})</h3>
      {teams.length === 0 ? (
        <div style={styles.empty}>
          <div style={{fontSize:48}}>👥</div>
          <h3>No teams yet</h3>
          <p style={{color:'var(--muted)'}}>Register for a competition to create your first team</p>
        </div>
      ) : (
        <div style={styles.teamGrid}>
          {teams.map(team => {
            const color = DOMAIN_COLORS[team.domain] || '#7c6ff7'
            const statusColor = STATUS_COLORS[team.comp_status] || '#8888aa'
            return (
              <div key={team.id} className="card animate-in" style={{...styles.teamCard, '--c':color}}>
                <div style={{...styles.teamCardGlow, background:`radial-gradient(circle at top right, ${color}12, transparent 60%)`}}/>

                <div style={styles.teamHeader}>
                  <div>
                    <h3 style={styles.teamName}>{team.name}</h3>
                    <div style={{fontSize:12,color:'var(--muted)',marginTop:2}}>
                      <span style={{color}}>{team.domain}</span> · {team.comp_title}
                    </div>
                  </div>
                  <span style={{...styles.statusPill, background:statusColor+'22', color:statusColor}}>{team.comp_status}</span>
                </div>

                <div style={styles.membersSection}>
                  <div style={styles.membersRow}>
                    {team.members?.map((m,i) => (
                      <div key={m.id} style={{...styles.memberSlot, zIndex:team.members.length-i, marginLeft: i>0?-8:0}}>
                        <MemberAvatar member={m} size={36}/>
                      </div>
                    ))}
                    <button onClick={()=>setAddMemberModal(team.id)} style={styles.addMemberBtn} title="Add member">+</button>
                  </div>
                  <div style={{display:'flex',flexDirection:'column',gap:6,marginTop:12}}>
                    {team.members?.map(m => (
                      <div key={m.id} style={styles.memberRow}>
                        <MemberAvatar member={m} size={26}/>
                        <span style={{fontSize:13,flex:1}}>{m.name}</span>
                        <span style={{fontSize:11,color:'var(--muted)',textTransform:'capitalize',background:'var(--bg3)',padding:'2px 8px',borderRadius:10}}>{m.role}</span>
                        <div style={styles.memberSkills}>
                          {m.skills?.slice(0,2).map((sk,si) => (
                            <span key={sk} style={{...styles.miniSkill, background:SKILL_COLORS[si*2%SKILL_COLORS.length]+'22', color:SKILL_COLORS[si*2%SKILL_COLORS.length]}}>{sk}</span>
                          ))}
                          {m.skills?.length>2 && <span style={{...styles.miniSkill,background:'var(--bg3)',color:'var(--muted)'}}>+{m.skills.length-2}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {addMemberModal && (
        <div style={styles.overlay} onClick={()=>{setAddMemberModal(null);setMemberMsg('')}}>
          <div style={styles.modal} onClick={e=>e.stopPropagation()} className="animate-in">
            <h3 style={{fontFamily:'Syne',fontSize:18,fontWeight:800,marginBottom:6}}>Add Team Member</h3>
            <p style={{color:'var(--muted)',fontSize:13,marginBottom:20}}>Enter their registered email address</p>
            <label>Member Email</label>
            <input value={memberEmail} onChange={e=>setMemberEmail(e.target.value)}
              placeholder="teammate@hack.com" style={{marginBottom:12}}
              onKeyDown={e=>e.key==='Enter'&&addMember()} />
            {memberMsg && <div style={{...styles.msg, color:memberMsg.startsWith('✅')?'#4fd686':'var(--red)'}}>{memberMsg}</div>}
            <div style={{display:'flex',gap:10,marginTop:4}}>
              <button className="btn btn-ghost" onClick={()=>{setAddMemberModal(null);setMemberMsg('')}} style={{flex:1,justifyContent:'center'}}>Cancel</button>
              <button className="btn btn-primary" onClick={addMember} style={{flex:1,justifyContent:'center'}}>Add Member</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  wrap: { padding:'32px', maxWidth:1000, margin:'0 auto' },
  title: { fontSize:26, fontWeight:800, marginBottom:24 },
  sectionTitle: { fontSize:16, fontWeight:700, marginBottom:14 },
  skillsRow: { display:'flex', flexWrap:'wrap', gap:8, marginBottom:16, minHeight:28 },
  addSkillRow: { display:'flex', gap:10, alignItems:'center', marginBottom:12 },
  suggestions: { display:'flex', alignItems:'center', gap:6, flexWrap:'wrap' },
  suggBtn: { padding:'3px 10px', borderRadius:20, border:'1px solid var(--border)', background:'transparent', color:'var(--muted)', cursor:'pointer', fontSize:11, fontFamily:'Space Grotesk', transition:'all 0.15s' },
  teamGrid: { display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(380px,1fr))', gap:20 },
  teamCard: { position:'relative', overflow:'hidden' },
  teamCardGlow: { position:'absolute', inset:0, pointerEvents:'none' },
  teamHeader: { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 },
  teamName: { fontFamily:'Syne', fontSize:18, fontWeight:800 },
  statusPill: { padding:'4px 10px', borderRadius:20, fontSize:11, fontWeight:700, textTransform:'capitalize', flexShrink:0 },
  membersSection: {},
  membersRow: { display:'flex', alignItems:'center', marginBottom:4 },
  memberSlot: { position:'relative' },
  addMemberBtn: { width:36, height:36, borderRadius:'50%', border:'2px dashed var(--border)', background:'transparent', color:'var(--muted)', cursor:'pointer', fontSize:18, display:'flex', alignItems:'center', justifyContent:'center', marginLeft:8, transition:'all 0.15s', fontFamily:'Space Grotesk' },
  memberRow: { display:'flex', alignItems:'center', gap:8, padding:'6px 8px', borderRadius:8, background:'var(--bg3)' },
  memberSkills: { display:'flex', gap:4 },
  miniSkill: { padding:'2px 7px', borderRadius:10, fontSize:10, fontWeight:600 },
  empty: { textAlign:'center', padding:60, display:'flex', flexDirection:'column', alignItems:'center', gap:12 },
  overlay: { position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, backdropFilter:'blur(4px)' },
  modal: { background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:20, padding:28, width:380, maxWidth:'90vw' },
  msg: { fontSize:13, marginBottom:8, fontWeight:600 },
}
