# ⚡ HackPortal — Hackathon Competition Management Platform

A full-stack app with **Python Flask + SQLite backend** and **React + Vite frontend**.

## Quick Start

```bash
chmod +x start.sh
./start.sh
```

Then open `frontend/dist/index.html` in your browser.

## Demo Logins

| Role    | Email               | Password  |
|---------|---------------------|-----------|
| Student | arjun@hack.com      | pass123   |
| Admin   | admin@hack.com      | admin123  |

Other students: priya@hack.com, rohan@hack.com, sneha@hack.com (all: pass123)

## Architecture

```
hackportal/
├── backend/
│   ├── app.py          # Flask API server (SQLite)
│   └── hackportal.db   # Auto-created SQLite database
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js      # API client
│   │   └── components/
│   │       ├── Login.jsx
│   │       ├── Sidebar.jsx
│   │       ├── Dashboard.jsx
│   │       ├── Competitions.jsx
│   │       ├── Teams.jsx
│   │       ├── Results.jsx
│   │       ├── Leaderboard.jsx
│   │       └── Manage.jsx
│   └── dist/           # Built frontend (ready to serve)
└── start.sh
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Login → JWT token |
| GET | /api/auth/me | Get current user + skills |
| GET | /api/competitions | List competitions (filterable) |
| POST | /api/competitions | Create competition (admin) |
| GET | /api/teams | Get my teams + members |
| POST | /api/teams | Create team for a competition |
| POST | /api/teams/:id/members | Add member by email |
| GET | /api/skills | Get my skills |
| POST | /api/skills | Add skill |
| DELETE | /api/skills/:id | Remove skill |
| GET | /api/results/me | Get my competition results |
| POST | /api/results | Record result (admin) |
| GET | /api/leaderboard | Global rankings |
| GET | /api/stats/dashboard | Dashboard stats + activity |

## Database Schema (SQLite)

- **users** — id, name, email, password_hash, role, avatar_color
- **competitions** — id, title, domain, dates, prize, mode, status
- **teams** — id, name, competition_id, created_by
- **team_members** — team_id, user_id, role
- **skills** — user_id, skill_name
- **results** — competition_id, team_id, rank, prize_won, points

## Running from Source

```bash
# Backend (port 5002)
cd backend
pip install flask flask-cors PyJWT
python3 app.py

# Frontend dev server (port 5173)
cd frontend
npm install
npm run dev
```

## Features by Screen

1. **Login** — Role cards (Student/Admin), JWT auth, smooth transitions
2. **Dashboard** — Stats row, upcoming competitions timeline, activity feed
3. **Competitions** — Filterable card grid by domain + status, team registration modal
4. **My Teams** — Team cards with member avatars, skill chips, add member by email
5. **Results** — Trophy shelf with medals, prizes, points per competition
6. **Leaderboard** — Podium for top 3 + animated rank table with medals
7. **Admin Manage** — Create competitions, record results
