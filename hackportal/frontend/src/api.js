const BASE = 'http://localhost:5002/api'

function getToken() { return localStorage.getItem('hp_token') }

async function req(method, path, body) {
  const headers = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`
  const res = await fetch(`${BASE}${path}`, {
    method, headers,
    body: body ? JSON.stringify(body) : undefined
  })
  if (res.status === 401) {
    localStorage.removeItem('hp_token')
    window.location.reload()
  }
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

export const api = {
  login: (email, password) => req('POST', '/auth/login', { email, password }),
  me: () => req('GET', '/auth/me'),
  competitions: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return req('GET', `/competitions${q ? '?' + q : ''}`)
  },
  createCompetition: (data) => req('POST', '/competitions', data),
  myTeams: () => req('GET', '/teams'),
  createTeam: (data) => req('POST', '/teams', data),
  addMember: (teamId, email) => req('POST', `/teams/${teamId}/members`, { email }),
  mySkills: () => req('GET', '/skills'),
  addSkill: (skill) => req('POST', '/skills', { skill }),
  removeSkill: (id) => req('DELETE', `/skills/${id}`),
  myResults: () => req('GET', '/results/me'),
  addResult: (data) => req('POST', '/results', data),
  leaderboard: () => req('GET', '/leaderboard'),
  dashboardStats: () => req('GET', '/stats/dashboard'),
}
