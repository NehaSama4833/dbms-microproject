import React, { useState, useEffect } from 'react'
import { api } from './api.js'
import Login from './components/Login.jsx'
import Sidebar from './components/Sidebar.jsx'
import Dashboard from './components/Dashboard.jsx'
import Competitions from './components/Competitions.jsx'
import Teams from './components/Teams.jsx'
import Results from './components/Results.jsx'
import Leaderboard from './components/Leaderboard.jsx'
import Manage from './components/Manage.jsx'

export default function App() {
  const [user, setUser] = useState(null)
  const [page, setPage] = useState('dashboard')
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('hp_token')
    if (token) {
      api.me().then(setUser).catch(() => localStorage.removeItem('hp_token')).finally(() => setChecking(false))
    } else {
      setChecking(false)
    }
  }, [])

  const onLogin = (u) => { setUser(u); setPage('dashboard') }
  const onLogout = () => { localStorage.removeItem('hp_token'); setUser(null); setPage('dashboard') }

  if (checking) {
    return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh' }}>
        <div style={{ textAlign:'center' }}>
          <div style={{ fontSize:32, marginBottom:12 }}>⚡</div>
          <div className="spinner" style={{ margin:'0 auto' }}/>
        </div>
      </div>
    )
  }

  if (!user) return <Login onLogin={onLogin}/>

  const pages = {
    dashboard: <Dashboard user={user}/>,
    competitions: <Competitions/>,
    teams: <Teams/>,
    results: <Results/>,
    leaderboard: <Leaderboard/>,
    manage: <Manage/>,
  }

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden' }}>
      <Sidebar user={user} page={page} setPage={setPage} onLogout={onLogout}/>
      <main style={{ flex:1, overflowY:'auto', background:'var(--bg)' }}>
        {pages[page] || pages.dashboard}
      </main>
    </div>
  )
}
