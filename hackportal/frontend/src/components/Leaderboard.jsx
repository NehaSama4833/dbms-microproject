import React, { useEffect, useState, useRef } from 'react'
import { api } from '../api.js'

function PodiumBlock({ user, position }) {
  const heights = { 1:160, 2:120, 3:90 }
  const colors = { 1:'#ffd700', 2:'#c0c0c0', 3:'#cd7f32' }
  const emojis = { 1:'🥇', 2:'🥈', 3:'🥉' }
  const h = heights[position]
  const color = colors[position]
  const initials = user?.name?.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', flex: position===1?1.3:1 }}>
      {/* Avatar */}
      <div style={{ position:'relative', marginBottom:12 }}>
        <div style={{
          width: position===1?72:56, height: position===1?72:56, borderRadius:'50%',
          background: user?.avatar_color || color,
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize: position===1?26:20, fontWeight:800, color:'white',
          border:`3px solid ${color}`,
          boxShadow:`0 0 ${position===1?30:20}px ${color}66`,
          animation: position===1?'glow 2s ease-in-out infinite':'none'
        }}>{initials}</div>
        <div style={{ position:'absolute', bottom:-4, right:-4, fontSize:position===1?20:16 }}>{emojis[position]}</div>
      </div>
      <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:position===1?16:14, textAlign:'center', marginBottom:4 }}>
        {user?.name}
      </div>
      <div style={{ fontSize:13, color, fontWeight:700, marginBottom:12 }}>{user?.total_points} pts</div>
      <div style={{ display:'flex', gap:4, justifyContent:'center', marginBottom:12 }}>
        {user?.gold>0&&<span style={{fontSize:11,background:'rgba(255,215,0,0.15)',color:'#ffd700',padding:'2px 7px',borderRadius:10,fontWeight:700}}>🥇×{user.gold}</span>}
        {user?.silver>0&&<span style={{fontSize:11,background:'rgba(192,192,192,0.1)',color:'#c0c0c0',padding:'2px 7px',borderRadius:10,fontWeight:700}}>🥈×{user.silver}</span>}
        {user?.bronze>0&&<span style={{fontSize:11,background:'rgba(205,127,50,0.1)',color:'#cd7f32',padding:'2px 7px',borderRadius:10,fontWeight:700}}>🥉×{user.bronze}</span>}
      </div>
      {/* Podium block */}
      <div style={{
        width:'100%', height:h, borderRadius:'8px 8px 0 0',
        background:`linear-gradient(180deg, ${color}33, ${color}11)`,
        border:`1px solid ${color}44`, borderBottom:'none',
        display:'flex', alignItems:'flex-start', justifyContent:'center',
        paddingTop:14, position:'relative',
      }}>
        <span style={{ fontFamily:'Syne', fontSize: position===1?48:36, fontWeight:900, color:`${color}33`, lineHeight:1, userSelect:'none' }}>
          {position}
        </span>
        <div style={{ position:'absolute', inset:0, background:`radial-gradient(ellipse at 50% 0, ${color}15, transparent 60%)` }}/>
      </div>
    </div>
  )
}

export default function Leaderboard() {
  const [board, setBoard] = useState([])
  const [loading, setLoading] = useState(true)
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    api.leaderboard().then(data => {
      setBoard(data)
      setTimeout(() => setAnimated(true), 100)
    }).finally(() => setLoading(false))
  }, [])

  const top3 = board.slice(0,3)
  const rest = board.slice(3)

  const getRankChange = () => Math.floor(Math.random()*5)-2 // Simulated

  if (loading) return <div style={{display:'flex',justifyContent:'center',padding:80}}><div className="spinner"/></div>

  return (
    <div style={styles.wrap}>
      <div style={styles.header}>
        <h2 style={styles.title}>Leaderboard</h2>
        <div style={styles.livePill}><span style={styles.liveDot}/>Live Rankings</div>
      </div>

      {/* Podium */}
      {top3.length >= 2 && (
        <div style={styles.podiumSection}>
          <div style={styles.podiumWrap}>
            {/* Reorder: 2nd, 1st, 3rd */}
            {[top3[1], top3[0], top3[2]].map((u, i) => u && (
              <PodiumBlock key={u.id} user={u} position={i===1?1:i===0?2:3}/>
            ))}
          </div>
          <div style={styles.podiumBase}/>
        </div>
      )}

      {/* Rank table */}
      <div className="card animate-in" style={{animationDelay:'400ms'}}>
        <h3 style={styles.tableTitle}>Full Rankings</h3>
        <div style={styles.tableHead}>
          <span style={{width:50}}>Rank</span>
          <span style={{flex:1}}>Player</span>
          <span style={{width:80,textAlign:'center'}}>Comps</span>
          <span style={{width:80,textAlign:'center'}}>Medals</span>
          <span style={{width:90,textAlign:'right'}}>Points</span>
        </div>
        {board.map((user, i) => {
          const isTop3 = i < 3
          const rankColors = ['#ffd700','#c0c0c0','#cd7f32']
          const initials = user.name?.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()
          return (
            <div key={user.id} style={{
              ...styles.tableRow,
              background: isTop3 ? `${rankColors[i]}08` : 'transparent',
              borderColor: isTop3 ? `${rankColors[i]}22` : 'var(--border)',
              animationDelay: `${(i+5)*60}ms`,
              transform: animated ? 'translateX(0)' : 'translateX(-20px)',
              opacity: animated ? 1 : 0,
              transition: `all 0.4s ease ${i*50}ms`,
            }}>
              <div style={{width:50, display:'flex', alignItems:'center', gap:4}}>
                <span style={{
                  fontFamily:'Syne', fontWeight:800, fontSize:16,
                  color: isTop3 ? rankColors[i] : 'var(--muted)'
                }}>#{user.rank}</span>
              </div>
              <div style={{flex:1, display:'flex', alignItems:'center', gap:10}}>
                <div style={{
                  width:36, height:36, borderRadius:'50%',
                  background: user.avatar_color || '#7c6ff7',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:13, fontWeight:700, color:'white',
                  boxShadow: isTop3 ? `0 0 12px ${rankColors[i]}44` : 'none'
                }}>{initials}</div>
                <span style={{fontWeight:600, fontSize:14}}>{user.name}</span>
              </div>
              <div style={{width:80,textAlign:'center'}}>
                <span style={{fontSize:13,color:'var(--muted)'}}>{user.competitions_entered}</span>
              </div>
              <div style={{width:80, textAlign:'center', display:'flex', gap:4, justifyContent:'center'}}>
                {user.gold>0&&<span title="Gold" style={{fontSize:13}}>🥇{user.gold}</span>}
                {user.silver>0&&<span title="Silver" style={{fontSize:13}}>🥈{user.silver}</span>}
                {user.bronze>0&&<span title="Bronze" style={{fontSize:13}}>🥉{user.bronze}</span>}
                {!user.gold&&!user.silver&&!user.bronze&&<span style={{color:'var(--border)'}}>—</span>}
              </div>
              <div style={{width:90, textAlign:'right'}}>
                <span style={{
                  fontFamily:'Syne', fontWeight:800, fontSize:16,
                  color: isTop3 ? rankColors[i] : 'var(--text)'
                }}>{user.total_points}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const styles = {
  wrap: { padding:'32px', maxWidth:900, margin:'0 auto' },
  header: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:28 },
  title: { fontSize:26, fontWeight:800 },
  livePill: { display:'flex', alignItems:'center', gap:6, padding:'6px 14px', background:'rgba(79,214,134,0.1)', border:'1px solid rgba(79,214,134,0.3)', borderRadius:20, fontSize:13, fontWeight:600, color:'#4fd686' },
  liveDot: { width:7, height:7, borderRadius:'50%', background:'#4fd686', animation:'pulse 1.5s ease-in-out infinite', display:'inline-block' },
  podiumSection: { marginBottom:28, background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:20, padding:'32px 24px 0', overflow:'hidden' },
  podiumWrap: { display:'flex', alignItems:'flex-end', gap:12, justifyContent:'center', maxWidth:580, margin:'0 auto' },
  podiumBase: { height:4, background:'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)', marginTop:0 },
  tableTitle: { fontSize:15, fontWeight:700, marginBottom:16 },
  tableHead: { display:'flex', alignItems:'center', padding:'8px 12px', fontSize:11, fontWeight:700, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.5px', borderBottom:'1px solid var(--border)', marginBottom:6 },
  tableRow: { display:'flex', alignItems:'center', padding:'12px', borderRadius:10, border:'1px solid transparent', marginBottom:4 },
}
