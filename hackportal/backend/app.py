from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3, hashlib, jwt, uuid, os, datetime, json, secrets

DIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frontend", "dist")

app = Flask(__name__, static_folder=DIST, static_url_path="")
CORS(app)

@app.route("/")
def home():
    return app.send_static_file("index.html")

# Signs the login tokens. A new one on every start, unless you set your own.
SECRET = os.environ.get("HACKPORTAL_SECRET") or secrets.token_hex(32)
DB_PATH = os.path.join(os.path.dirname(__file__), "hackportal.db")

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    c = conn.cursor()
    c.executescript("""
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'student',
        avatar_color TEXT,
        created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS competitions (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        domain TEXT NOT NULL,
        description TEXT,
        start_date TEXT,
        end_date TEXT,
        prize TEXT,
        mode TEXT DEFAULT 'online',
        max_team_size INTEGER DEFAULT 4,
        status TEXT DEFAULT 'upcoming',
        created_by TEXT,
        created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS teams (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        competition_id TEXT,
        created_by TEXT,
        created_at TEXT,
        FOREIGN KEY (competition_id) REFERENCES competitions(id)
    );

    CREATE TABLE IF NOT EXISTS team_members (
        id TEXT PRIMARY KEY,
        team_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        role TEXT DEFAULT 'member',
        joined_at TEXT,
        FOREIGN KEY (team_id) REFERENCES teams(id)
    );

    CREATE TABLE IF NOT EXISTS skills (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        skill_name TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS results (
        id TEXT PRIMARY KEY,
        competition_id TEXT NOT NULL,
        team_id TEXT NOT NULL,
        rank INTEGER,
        prize_won TEXT,
        points INTEGER DEFAULT 0,
        created_at TEXT,
        FOREIGN KEY (competition_id) REFERENCES competitions(id),
        FOREIGN KEY (team_id) REFERENCES teams(id)
    );
    """)

    # the demo data goes in once, not again on every start
    if c.execute("SELECT 1 FROM users LIMIT 1").fetchone():
        conn.commit()
        conn.close()
        return
    conn.commit()

    # Seed data
    def hash_pw(pw): return hashlib.sha256(pw.encode()).hexdigest()
    colors = ["#FF6B6B","#4ECDC4","#45B7D1","#96CEB4","#FFEAA7","#DDA0DD","#98D8C8","#F7DC6F"]

    users = [
        (str(uuid.uuid4()), "Arjun Sharma", "arjun@hack.com", hash_pw("pass123"), "student", colors[0], "2024-01-10"),
        (str(uuid.uuid4()), "Priya Patel", "priya@hack.com", hash_pw("pass123"), "student", colors[1], "2024-01-12"),
        (str(uuid.uuid4()), "Rohan Mehta", "rohan@hack.com", hash_pw("pass123"), "student", colors[2], "2024-01-15"),
        (str(uuid.uuid4()), "Sneha Kumar", "sneha@hack.com", hash_pw("pass123"), "student", colors[3], "2024-01-18"),
        (str(uuid.uuid4()), "Dev Kapoor", "dev@hack.com", hash_pw("pass123"), "student", colors[4], "2024-01-20"),
        (str(uuid.uuid4()), "Ananya Singh", "ananya@hack.com", hash_pw("pass123"), "student", colors[5], "2024-01-22"),
        (str(uuid.uuid4()), "Karan Verma", "karan@hack.com", hash_pw("pass123"), "student", colors[6], "2024-02-01"),
        (str(uuid.uuid4()), "Admin User", "admin@hack.com", hash_pw("admin123"), "admin", colors[7], "2024-01-01"),
    ]
    c.executemany("INSERT OR IGNORE INTO users VALUES (?,?,?,?,?,?,?)", users)

    comps = [
        (str(uuid.uuid4()), "HackSphere 2024", "AI/ML", "Build innovative ML solutions for real-world problems", "2024-03-01", "2024-03-03", "₹1,00,000", "hybrid", 4, "active", users[7][0], "2024-02-01"),
        (str(uuid.uuid4()), "WebWave Championship", "Web Dev", "Create stunning web applications from scratch", "2024-03-15", "2024-03-16", "₹50,000", "online", 3, "upcoming", users[7][0], "2024-02-05"),
        (str(uuid.uuid4()), "DataStorm 3.0", "Data Science", "Uncover insights from massive datasets", "2024-02-10", "2024-02-12", "₹75,000", "online", 5, "completed", users[7][0], "2024-01-20"),
        (str(uuid.uuid4()), "CyberShield CTF", "Cybersecurity", "Capture the flag with real-world security challenges", "2024-04-01", "2024-04-03", "₹1,50,000", "online", 4, "upcoming", users[7][0], "2024-02-10"),
        (str(uuid.uuid4()), "BlockBuilders Hackathon", "Blockchain", "Build DApps on the cutting edge", "2024-02-20", "2024-02-22", "₹80,000", "hybrid", 4, "completed", users[7][0], "2024-01-25"),
        (str(uuid.uuid4()), "IoT Innovate Challenge", "IoT", "Connect the physical and digital worlds", "2024-05-10", "2024-05-12", "₹60,000", "offline", 4, "upcoming", users[7][0], "2024-03-01"),
    ]
    c.executemany("INSERT OR IGNORE INTO competitions VALUES (?,?,?,?,?,?,?,?,?,?,?,?)", comps)

    # Teams and members
    team1_id = str(uuid.uuid4())
    team2_id = str(uuid.uuid4())
    team3_id = str(uuid.uuid4())
    teams = [
        (team1_id, "NeuralNinjas", comps[0][0], users[0][0], "2024-02-15"),
        (team2_id, "CodeCraft", comps[1][0], users[1][0], "2024-02-20"),
        (team3_id, "DataDynamos", comps[2][0], users[0][0], "2024-01-25"),
    ]
    c.executemany("INSERT OR IGNORE INTO teams VALUES (?,?,?,?,?)", teams)

    members = [
        (str(uuid.uuid4()), team1_id, users[0][0], "leader", "2024-02-15"),
        (str(uuid.uuid4()), team1_id, users[1][0], "member", "2024-02-15"),
        (str(uuid.uuid4()), team1_id, users[2][0], "member", "2024-02-16"),
        (str(uuid.uuid4()), team2_id, users[1][0], "leader", "2024-02-20"),
        (str(uuid.uuid4()), team2_id, users[3][0], "member", "2024-02-20"),
        (str(uuid.uuid4()), team3_id, users[0][0], "leader", "2024-01-25"),
        (str(uuid.uuid4()), team3_id, users[4][0], "member", "2024-01-26"),
        (str(uuid.uuid4()), team3_id, users[5][0], "member", "2024-01-26"),
        (str(uuid.uuid4()), team3_id, users[6][0], "member", "2024-01-27"),
    ]
    c.executemany("INSERT OR IGNORE INTO team_members VALUES (?,?,?,?,?)", members)

    skills_data = [
        (str(uuid.uuid4()), users[0][0], "Machine Learning"),
        (str(uuid.uuid4()), users[0][0], "Python"),
        (str(uuid.uuid4()), users[0][0], "TensorFlow"),
        (str(uuid.uuid4()), users[1][0], "React"),
        (str(uuid.uuid4()), users[1][0], "Node.js"),
        (str(uuid.uuid4()), users[1][0], "UI/UX"),
        (str(uuid.uuid4()), users[2][0], "Cybersecurity"),
        (str(uuid.uuid4()), users[2][0], "Networking"),
        (str(uuid.uuid4()), users[3][0], "Data Science"),
        (str(uuid.uuid4()), users[3][0], "R"),
        (str(uuid.uuid4()), users[4][0], "Blockchain"),
        (str(uuid.uuid4()), users[4][0], "Solidity"),
        (str(uuid.uuid4()), users[5][0], "Flutter"),
        (str(uuid.uuid4()), users[5][0], "Dart"),
        (str(uuid.uuid4()), users[6][0], "DevOps"),
        (str(uuid.uuid4()), users[6][0], "Docker"),
    ]
    c.executemany("INSERT OR IGNORE INTO skills VALUES (?,?,?)", skills_data)

    results_data = [
        (str(uuid.uuid4()), comps[2][0], team3_id, 1, "₹75,000", 100, "2024-02-12"),
        (str(uuid.uuid4()), comps[4][0], team1_id, 2, "₹25,000", 75, "2024-02-22"),
    ]
    c.executemany("INSERT OR IGNORE INTO results VALUES (?,?,?,?,?,?,?)", results_data)

    conn.commit()
    conn.close()

def make_token(user_id, role):
    payload = {"user_id": user_id, "role": role, "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7)}
    return jwt.encode(payload, SECRET, algorithm="HS256")

def auth_required(f):
    from functools import wraps
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get("Authorization", "").replace("Bearer ", "")
        if not token:
            return jsonify({"error": "No token"}), 401
        try:
            payload = jwt.decode(token, SECRET, algorithms=["HS256"])
            request.user_id = payload["user_id"]
            request.user_role = payload["role"]
        except:
            return jsonify({"error": "Invalid token"}), 401
        return f(*args, **kwargs)
    return decorated

# ─── AUTH ───────────────────────────────────────────────────────────
@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.json
    conn = get_db()
    user = conn.execute("SELECT * FROM users WHERE email=?", (data["email"],)).fetchone()
    conn.close()
    if not user or user["password_hash"] != hashlib.sha256(data["password"].encode()).hexdigest():
        return jsonify({"error": "Invalid credentials"}), 401
    token = make_token(user["id"], user["role"])
    return jsonify({"token": token, "user": dict(user)})

@app.route("/api/auth/me", methods=["GET"])
@auth_required
def me():
    conn = get_db()
    user = conn.execute("SELECT * FROM users WHERE id=?", (request.user_id,)).fetchone()
    skills = conn.execute("SELECT skill_name FROM skills WHERE user_id=?", (request.user_id,)).fetchall()
    conn.close()
    u = dict(user)
    u["skills"] = [s["skill_name"] for s in skills]
    return jsonify(u)

# ─── COMPETITIONS ────────────────────────────────────────────────────
@app.route("/api/competitions", methods=["GET"])
@auth_required
def get_competitions():
    domain = request.args.get("domain")
    status = request.args.get("status")
    conn = get_db()
    q = "SELECT * FROM competitions WHERE 1=1"
    params = []
    if domain and domain != "all":
        q += " AND domain=?"; params.append(domain)
    if status and status != "all":
        q += " AND status=?"; params.append(status)
    q += " ORDER BY start_date ASC"
    comps = [dict(r) for r in conn.execute(q, params).fetchall()]
    conn.close()
    return jsonify(comps)

@app.route("/api/competitions", methods=["POST"])
@auth_required
def create_competition():
    if request.user_role != "admin":
        return jsonify({"error": "Admin only"}), 403
    data = request.json
    id = str(uuid.uuid4())
    now = datetime.datetime.utcnow().isoformat()
    conn = get_db()
    conn.execute("INSERT INTO competitions VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
        (id, data["title"], data["domain"], data.get("description",""), data["start_date"],
         data["end_date"], data.get("prize",""), data.get("mode","online"),
         data.get("max_team_size",4), "upcoming", request.user_id, now))
    conn.commit()
    comp = dict(conn.execute("SELECT * FROM competitions WHERE id=?", (id,)).fetchone())
    conn.close()
    return jsonify(comp), 201

# ─── TEAMS ──────────────────────────────────────────────────────────
@app.route("/api/teams", methods=["GET"])
@auth_required
def get_my_teams():
    conn = get_db()
    team_ids = conn.execute(
        "SELECT team_id FROM team_members WHERE user_id=?", (request.user_id,)
    ).fetchall()
    teams = []
    for row in team_ids:
        tid = row["team_id"]
        team = conn.execute("SELECT t.*, c.title as comp_title, c.domain, c.status as comp_status FROM teams t JOIN competitions c ON t.competition_id=c.id WHERE t.id=?", (tid,)).fetchone()
        if not team: continue
        members = conn.execute("""
            SELECT u.id, u.name, u.avatar_color, tm.role,
                   GROUP_CONCAT(s.skill_name) as skills
            FROM team_members tm 
            JOIN users u ON tm.user_id=u.id 
            LEFT JOIN skills s ON s.user_id=u.id
            WHERE tm.team_id=?
            GROUP BY u.id
        """, (tid,)).fetchall()
        t = dict(team)
        t["members"] = []
        for m in members:
            md = dict(m)
            md["skills"] = md["skills"].split(",") if md["skills"] else []
            t["members"].append(md)
        teams.append(t)
    conn.close()
    return jsonify(teams)

@app.route("/api/teams", methods=["POST"])
@auth_required
def create_team():
    data = request.json
    conn = get_db()
    comp = conn.execute("SELECT * FROM competitions WHERE id=?", (data["competition_id"],)).fetchone()
    if not comp:
        return jsonify({"error": "Competition not found"}), 404
    id = str(uuid.uuid4())
    now = datetime.datetime.utcnow().isoformat()
    conn.execute("INSERT INTO teams VALUES (?,?,?,?,?)", (id, data["name"], data["competition_id"], request.user_id, now))
    conn.execute("INSERT INTO team_members VALUES (?,?,?,?,?)", (str(uuid.uuid4()), id, request.user_id, "leader", now))
    conn.commit()
    conn.close()
    return jsonify({"id": id, "name": data["name"]}), 201

@app.route("/api/teams/<tid>/members", methods=["POST"])
@auth_required
def add_member(tid):
    data = request.json
    conn = get_db()
    user = conn.execute("SELECT * FROM users WHERE email=?", (data["email"],)).fetchone()
    if not user:
        return jsonify({"error": "User not found"}), 404
    existing = conn.execute("SELECT * FROM team_members WHERE team_id=? AND user_id=?", (tid, user["id"])).fetchone()
    if existing:
        return jsonify({"error": "Already a member"}), 400
    conn.execute("INSERT INTO team_members VALUES (?,?,?,?,?)",
        (str(uuid.uuid4()), tid, user["id"], "member", datetime.datetime.utcnow().isoformat()))
    conn.commit()
    conn.close()
    return jsonify({"message": "Member added"})

# ─── SKILLS ─────────────────────────────────────────────────────────
@app.route("/api/skills", methods=["POST"])
@auth_required
def add_skill():
    data = request.json
    conn = get_db()
    existing = conn.execute("SELECT * FROM skills WHERE user_id=? AND skill_name=?", (request.user_id, data["skill"])).fetchone()
    if existing:
        return jsonify({"error": "Skill already added"}), 400
    conn.execute("INSERT INTO skills VALUES (?,?,?)", (str(uuid.uuid4()), request.user_id, data["skill"]))
    conn.commit()
    conn.close()
    return jsonify({"message": "Skill added"})

@app.route("/api/skills/<skill_id>", methods=["DELETE"])
@auth_required
def remove_skill(skill_id):
    conn = get_db()
    conn.execute("DELETE FROM skills WHERE id=? AND user_id=?", (skill_id, request.user_id))
    conn.commit()
    conn.close()
    return jsonify({"message": "Skill removed"})

@app.route("/api/skills", methods=["GET"])
@auth_required
def get_skills():
    conn = get_db()
    skills = conn.execute("SELECT * FROM skills WHERE user_id=?", (request.user_id,)).fetchall()
    conn.close()
    return jsonify([dict(s) for s in skills])

# ─── RESULTS ────────────────────────────────────────────────────────
@app.route("/api/results/me", methods=["GET"])
@auth_required
def get_my_results():
    conn = get_db()
    results = conn.execute("""
        SELECT r.*, c.title as comp_title, c.domain, t.name as team_name
        FROM results r
        JOIN competitions c ON r.competition_id=c.id
        JOIN teams t ON r.team_id=t.id
        WHERE t.id IN (SELECT team_id FROM team_members WHERE user_id=?)
        ORDER BY r.created_at DESC
    """, (request.user_id,)).fetchall()
    conn.close()
    return jsonify([dict(r) for r in results])

@app.route("/api/results", methods=["POST"])
@auth_required
def add_result():
    if request.user_role != "admin":
        return jsonify({"error": "Admin only"}), 403
    data = request.json
    id = str(uuid.uuid4())
    now = datetime.datetime.utcnow().isoformat()
    conn = get_db()
    conn.execute("INSERT INTO results VALUES (?,?,?,?,?,?,?)",
        (id, data["competition_id"], data["team_id"], data["rank"], data.get("prize_won",""), data.get("points",0), now))
    conn.commit()
    conn.close()
    return jsonify({"id": id}), 201

# ─── LEADERBOARD ─────────────────────────────────────────────────────
@app.route("/api/leaderboard", methods=["GET"])
@auth_required
def get_leaderboard():
    conn = get_db()
    rows = conn.execute("""
        SELECT u.id, u.name, u.avatar_color,
               COUNT(DISTINCT tm.team_id) as competitions_entered,
               COALESCE(SUM(r.points),0) as total_points,
               COUNT(CASE WHEN r.rank=1 THEN 1 END) as gold,
               COUNT(CASE WHEN r.rank=2 THEN 1 END) as silver,
               COUNT(CASE WHEN r.rank=3 THEN 1 END) as bronze
        FROM users u
        LEFT JOIN team_members tm ON tm.user_id=u.id
        LEFT JOIN results r ON r.team_id=tm.team_id
        WHERE u.role='student'
        GROUP BY u.id
        ORDER BY total_points DESC, gold DESC
        LIMIT 20
    """).fetchall()
    conn.close()
    board = []
    for i, r in enumerate(rows):
        d = dict(r)
        d["rank"] = i + 1
        board.append(d)
    return jsonify(board)

# ─── STATS ──────────────────────────────────────────────────────────
@app.route("/api/stats/dashboard", methods=["GET"])
@auth_required
def dashboard_stats():
    conn = get_db()
    uid = request.user_id
    teams_count = conn.execute("SELECT COUNT(*) as c FROM team_members WHERE user_id=?", (uid,)).fetchone()["c"]
    wins = conn.execute("""
        SELECT COUNT(*) as c FROM results r 
        JOIN team_members tm ON r.team_id=tm.team_id 
        WHERE tm.user_id=? AND r.rank=1
    """, (uid,)).fetchone()["c"]
    points = conn.execute("""
        SELECT COALESCE(SUM(r.points),0) as p FROM results r 
        JOIN team_members tm ON r.team_id=tm.team_id 
        WHERE tm.user_id=?
    """, (uid,)).fetchone()["p"]
    active_comps = conn.execute("SELECT COUNT(*) as c FROM competitions WHERE status='active'").fetchone()["c"]
    upcoming = conn.execute("SELECT * FROM competitions WHERE status='upcoming' ORDER BY start_date ASC LIMIT 3").fetchall()
    recent_teams = conn.execute("""
        SELECT t.name, c.title, c.domain, tm.joined_at 
        FROM team_members tm JOIN teams t ON tm.team_id=t.id 
        JOIN competitions c ON t.competition_id=c.id 
        WHERE tm.user_id=? ORDER BY tm.joined_at DESC LIMIT 5
    """, (uid,)).fetchall()
    conn.close()
    return jsonify({
        "teams": teams_count,
        "wins": wins,
        "points": points,
        "active_competitions": active_comps,
        "upcoming": [dict(r) for r in upcoming],
        "recent_activity": [dict(r) for r in recent_teams]
    })

if __name__ == "__main__":
    init_db()
    print("✅ Database initialized")
    app.run(port=5002, debug=False)
