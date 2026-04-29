import React, { useEffect, useState } from 'react'
import { api } from '../api.js'

const DOMAIN_COLORS = {
  'AI/ML': '#7c6ff7', 'Web Dev': '#4fd6be', 'Data Science': '#f7c06f',
  'Cybersecurity': '#f7796f', 'Blockchain': '#6ff7a8', 'IoT': '#f76fd4'
}
const DOMAIN_ICONS = {
  'AI/ML':'🧠','Web Dev':'🌐','Data Science':'📊','Cybersecurity':'🔐','Blockchain':'⛓️','IoT':'📡'
}

function StatCard({ icon, label, value, color, delay }) {
  return (
    <div style={{ ...styles.statCard, animationDelay: delay+'ms' }} className="animate-in">
      <div style={{ ...styles.statIcon, background: color+'22', color }}>{icon}</div>
      <div style={styles.statValue}>{value}</div>
      <div style={styles.statLabel}>{label}</div>
    </div>
  )
}

function TimelineComp({ comp }) {
  const color = DOMAIN_COLORS[comp.domain] || '#7c6ff7'
  const icon = DOMAIN_ICONS[comp.domain] || '🏆'
  const days = Math.ceil((new Date(comp.start_date) - new Date()) / 86400000)
  return (
    <div style={styles.timelineItem}>
      <div style={{ ...styles.timelineDot, background: color, boxShadow: `0 0 10px ${color}66` }}/>
      <div style={styles.timelineContent}>
        <div style={styles.timelineTitle}>{icon} {comp.title}</div>
        <div style={styles.timelineMeta}>
          <span style={{ color }}>{comp.domain}</span>
          <span style={styles.dot}>·</span>
          <span style={{color:'var(--muted)',fontSize:12}}>{comp.prize}</span>
          <span style={styles.dot}>·</span>
          <span style={{color: days <= 7 ? '#f7796f' : 'var(--muted)', fontSize:12}}>
            {days > 0 ? `in ${days}d` : 'Today!'}
          </span>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard({ user }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.dashboardStats().then(setStats).finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={styles.loading}><div className="spinner"/></div>

  const statData = [
    { icon:'👥', label:'Teams Joined', value: stats?.teams ?? 0, color:'#7c6ff7', delay:0 },
    { icon:'🏆', label:'Competitions Won', value: stats?.wins ?? 0, color:'#ffd700', delay:80 },
    { icon:'⚡', label:'Total Points', value: stats?.points ?? 0, color:'#4fd6be', delay:160 },
    { icon:'🔥', label:'Active Competitions', value: stats?.active_competitions ?? 0, color:'#f7796f', delay:240 },
  ]

  return (
    <div style={styles.wrap}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.greeting}>Welcome back, {user.name.split(' ')[0]} 👋</h1>
          <p style={styles.sub}>Here's your hackathon overview</p>
        </div>
        <div style={styles.dateBadge}>
          {new Date().toLocaleDateString('en-IN', { weekday:'long', month:'long', day:'numeric' })}
        </div>
      </div>

      <div style={styles.statsGrid}>
        {statData.map(s => <StatCard key={s.label} {...s}/>)}
      </div>

      <div style={styles.twoCol}>
        <div className="card animate-in" style={{animationDelay:'300ms'}}>
          <h3 style={styles.sectionTitle}>Upcoming Competitions</h3>
          {stats?.upcoming?.length === 0 && <p style={{color:'var(--muted)',fontSize:14}}>No upcoming competitions</p>}
          <div style={styles.timeline}>
            <div style={styles.timelineLine}/>
            {stats?.upcoming?.map(c => <TimelineComp key={c.id} comp={c}/>)}
          </div>
        </div>

        <div className="card animate-in" style={{animationDelay:'380ms'}}>
          <h3 style={styles.sectionTitle}>Recent Activity</h3>
          {stats?.recent_activity?.length === 0 && <p style={{color:'var(--muted)',fontSize:14}}>No recent activity</p>}
          <div style={styles.activityList}>
            {stats?.recent_activity?.map((a, i) => {
              const color = DOMAIN_COLORS[a.domain] || '#7c6ff7'
              const icon = DOMAIN_ICONS[a.domain] || '🏆'
              return (
                <div key={i} style={styles.activityItem}>
                  <div style={{ ...styles.activityIcon, background: color+'22', color }}>{icon}</div>
                  <div style={styles.activityInfo}>
                    <span style={styles.activityTitle}>Joined "{a.name}"</span>
                    <span style={styles.activitySub}>{a.title}</span>
                  </div>
                  <span style={{...styles.activityTime, color}}>
                    {new Date(a.joined_at).toLocaleDateString('en-IN',{month:'short',day:'numeric'})}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  wrap: { padding:'32px', maxWidth:1100, margin:'0 auto' },
  loading: { display:'flex', alignItems:'center', justifyContent:'center', height:400 },
  header: { display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:32 },
  greeting: { fontSize:28, fontWeight:800, marginBottom:4 },
  sub: { color:'var(--muted)', fontSize:14 },
  dateBadge: { background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:8, padding:'8px 14px', fontSize:13, color:'var(--muted)' },
  statsGrid: { display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 },
  statCard: { background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:16, padding:'20px', display:'flex', flexDirection:'column', gap:8, position:'relative', overflow:'hidden' },
  statIcon: { width:40, height:40, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, marginBottom:4 },
  statValue: { fontFamily:'Syne', fontSize:32, fontWeight:800, lineHeight:1 },
  statLabel: { fontSize:13, color:'var(--muted)', fontWeight:500 },
  twoCol: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 },
  sectionTitle: { fontSize:16, fontWeight:700, marginBottom:20 },
  timeline: { position:'relative', display:'flex', flexDirection:'column', gap:16, paddingLeft:20 },
  timelineLine: { position:'absolute', left:6, top:6, bottom:0, width:1, background:'var(--border)' },
  timelineItem: { display:'flex', gap:14, alignItems:'flex-start', position:'relative' },
  timelineDot: { width:12, height:12, borderRadius:'50%', flexShrink:0, marginTop:4 },
  timelineContent: { flex:1 },
  timelineTitle: { fontSize:14, fontWeight:600, marginBottom:4 },
  timelineMeta: { display:'flex', alignItems:'center', gap:6, fontSize:12 },
  dot: { color:'var(--border)' },
  activityList: { display:'flex', flexDirection:'column', gap:12 },
  activityItem: { display:'flex', alignItems:'center', gap:12, padding:'10px 0', borderBottom:'1px solid var(--border)' },
  activityIcon: { width:36, height:36, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 },
  activityInfo: { flex:1, display:'flex', flexDirection:'column' },
  activityTitle: { fontSize:13, fontWeight:600 },
  activitySub: { fontSize:12, color:'var(--muted)' },
  activityTime: { fontSize:12, fontWeight:600, flexShrink:0 },
}
