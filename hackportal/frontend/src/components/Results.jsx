import React, { useEffect, useState } from 'react'
import { api } from '../api.js'

const MEDALS = {
  1: { emoji:'🥇', color:'#ffd700', label:'Gold', bg:'rgba(255,215,0,0.1)', shadow:'0 0 30px rgba(255,215,0,0.3)' },
  2: { emoji:'🥈', color:'#c0c0c0', label:'Silver', bg:'rgba(192,192,192,0.1)', shadow:'0 0 30px rgba(192,192,192,0.2)' },
  3: { emoji:'🥉', color:'#cd7f32', label:'Bronze', bg:'rgba(205,127,50,0.1)', shadow:'0 0 30px rgba(205,127,50,0.2)' },
}

const DOMAIN_COLORS = {
  'AI/ML':'#7c6ff7','Web Dev':'#4fd6be','Data Science':'#f7c06f',
  'Cybersecurity':'#f7796f','Blockchain':'#6ff7a8','IoT':'#f76fd4'
}
const DOMAIN_ICONS = { 'AI/ML':'🧠','Web Dev':'🌐','Data Science':'📊','Cybersecurity':'🔐','Blockchain':'⛓️','IoT':'📡' }

function TrophyCard({ result, index }) {
  const medal = MEDALS[result.rank] || { emoji:'🏅', color:'#8888aa', label:`#${result.rank}`, bg:'rgba(136,136,170,0.1)', shadow:'none' }
  const domainColor = DOMAIN_COLORS[result.domain] || '#7c6ff7'
  const domainIcon = DOMAIN_ICONS[result.domain] || '🏆'

  return (
    <div style={{ ...styles.trophyCard, animationDelay:`${index*80}ms`, border:`1px solid ${medal.color}33` }} className="animate-in">
      <div style={{ ...styles.trophyGlow, background:`radial-gradient(circle at 50% 0, ${medal.color}18, transparent 60%)` }}/>

      <div style={styles.trophyTop}>
        <div style={{ ...styles.medalBadge, background: medal.bg, boxShadow: medal.shadow }}>
          <span style={styles.medalEmoji}>{medal.emoji}</span>
          <span style={{ ...styles.medalLabel, color: medal.color }}>{medal.label}</span>
        </div>
        <div style={{ ...styles.domainTag, background:domainColor+'22', color:domainColor }}>
          {domainIcon} {result.domain}
        </div>
      </div>

      <h3 style={styles.compName}>{result.comp_title}</h3>
      <p style={{fontSize:13,color:'var(--muted)',marginBottom:16}}>Team: <span style={{color:'var(--text)',fontWeight:600}}>{result.team_name}</span></p>

      <div style={styles.trophyStats}>
        {result.prize_won && (
          <div style={{...styles.statBox, border:`1px solid ${medal.color}33`}}>
            <span style={{fontSize:20}}>💰</span>
            <span style={{ ...styles.statVal, color:medal.color }}>{result.prize_won}</span>
            <span style={styles.statKey}>Prize Won</span>
          </div>
        )}
        <div style={styles.statBox}>
          <span style={{fontSize:20}}>⚡</span>
          <span style={styles.statVal}>{result.points}</span>
          <span style={styles.statKey}>Points</span>
        </div>
        <div style={styles.statBox}>
          <span style={{fontSize:20}}>📅</span>
          <span style={styles.statVal}>{new Date(result.created_at).toLocaleDateString('en-IN',{month:'short',day:'numeric',year:'numeric'})}</span>
          <span style={styles.statKey}>Date</span>
        </div>
      </div>

      {/* Decorative trophy shelf line */}
      <div style={{...styles.shelfLine, background:`linear-gradient(90deg, transparent, ${medal.color}66, transparent)`}}/>
    </div>
  )
}

function EmptyShelf() {
  return (
    <div style={styles.emptyShelf}>
      <div style={styles.shelfDecor}>
        <div style={{...styles.emptyTrophy}}>🏆</div>
        <div style={{...styles.emptyTrophy,fontSize:48,opacity:0.4}}>🥇</div>
        <div style={{...styles.emptyTrophy,fontSize:40,opacity:0.25}}>🥈</div>
      </div>
      <h3 style={{fontFamily:'Syne',fontSize:20,fontWeight:800,marginBottom:8}}>Your Trophy Shelf is Empty</h3>
      <p style={{color:'var(--muted)',fontSize:14,maxWidth:360,textAlign:'center',lineHeight:1.6}}>
        Start competing in hackathons to earn medals, prizes and points. Your achievements will be displayed here.
      </p>
    </div>
  )
}

export default function Results() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.myResults().then(setResults).finally(() => setLoading(false))
  }, [])

  const totalPoints = results.reduce((s,r) => s + (r.points||0), 0)
  const gold = results.filter(r=>r.rank===1).length
  const silver = results.filter(r=>r.rank===2).length
  const bronze = results.filter(r=>r.rank===3).length

  if (loading) return <div style={{display:'flex',justifyContent:'center',padding:80}}><div className="spinner"/></div>

  return (
    <div style={styles.wrap}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Results & Achievements</h2>
          <p style={{color:'var(--muted)',fontSize:14}}>{results.length} result{results.length!==1?'s':''} across all competitions</p>
        </div>
      </div>

      {results.length > 0 && (
        <div style={styles.summaryBar} className="animate-in">
          {[
            { icon:'⚡', label:'Total Points', value:totalPoints, color:'#7c6ff7' },
            { icon:'🥇', label:'Gold', value:gold, color:'#ffd700' },
            { icon:'🥈', label:'Silver', value:silver, color:'#c0c0c0' },
            { icon:'🥉', label:'Bronze', value:bronze, color:'#cd7f32' },
          ].map(stat => (
            <div key={stat.label} style={styles.summaryItem}>
              <span style={{fontSize:22}}>{stat.icon}</span>
              <span style={{...styles.summaryVal, color:stat.color}}>{stat.value}</span>
              <span style={styles.summaryKey}>{stat.label}</span>
            </div>
          ))}
        </div>
      )}

      {results.length === 0 ? (
        <EmptyShelf/>
      ) : (
        <div style={styles.shelfWrap}>
          <div style={styles.shelfGrid}>
            {results.map((r,i) => <TrophyCard key={r.id} result={r} index={i}/>)}
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  wrap: { padding:'32px', maxWidth:1100, margin:'0 auto' },
  header: { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24 },
  title: { fontSize:26, fontWeight:800, marginBottom:4 },
  summaryBar: { display:'flex', gap:1, background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:14, overflow:'hidden', marginBottom:28 },
  summaryItem: { flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4, padding:'20px 16px', borderRight:'1px solid var(--border)' },
  summaryVal: { fontFamily:'Syne', fontSize:28, fontWeight:800, lineHeight:1 },
  summaryKey: { fontSize:11, color:'var(--muted)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px' },
  shelfWrap: {},
  shelfGrid: { display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:20 },
  trophyCard: { background:'var(--bg2)', borderRadius:18, padding:22, position:'relative', overflow:'hidden', transition:'transform 0.2s', cursor:'default' },
  trophyGlow: { position:'absolute', inset:0, pointerEvents:'none' },
  trophyTop: { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 },
  medalBadge: { display:'flex', flexDirection:'column', alignItems:'center', gap:2, padding:'10px 14px', borderRadius:12 },
  medalEmoji: { fontSize:36, lineHeight:1 },
  medalLabel: { fontSize:11, fontWeight:800, textTransform:'uppercase', letterSpacing:'1px' },
  domainTag: { padding:'5px 10px', borderRadius:20, fontSize:11, fontWeight:600 },
  compName: { fontFamily:'Syne', fontSize:16, fontWeight:800, marginBottom:4, lineHeight:1.3 },
  trophyStats: { display:'flex', gap:8, marginTop:4 },
  statBox: { flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:3, padding:'10px 8px', background:'var(--bg3)', borderRadius:10, border:'1px solid var(--border)' },
  statVal: { fontFamily:'Syne', fontWeight:800, fontSize:13, textAlign:'center' },
  statKey: { fontSize:10, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.5px', textAlign:'center' },
  shelfLine: { position:'absolute', bottom:0, left:0, right:0, height:2, opacity:0.6 },
  emptyShelf: { display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'80px 24px', gap:16 },
  shelfDecor: { display:'flex', alignItems:'flex-end', gap:16, marginBottom:16 },
  emptyTrophy: { fontSize:64, opacity:0.3, animation:'bounce 2s ease-in-out infinite' },
}
