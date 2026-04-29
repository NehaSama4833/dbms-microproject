#!/bin/bash
echo "🚀 Starting HackPortal..."
echo ""

# Check Python
if ! command -v python3 &>/dev/null; then
  echo "❌ Python3 not found. Please install Python 3.8+"
  exit 1
fi

# Install Python dependencies
echo "📦 Installing Python dependencies..."
pip install flask flask-cors PyJWT --quiet --break-system-packages 2>/dev/null || \
pip install flask flask-cors PyJWT --quiet 2>/dev/null

# Start backend
echo "⚡ Starting backend on http://localhost:5002..."
cd backend
python3 app.py &
BACKEND_PID=$!
cd ..
sleep 2

# Check if backend started
if ! kill -0 $BACKEND_PID 2>/dev/null; then
  echo "❌ Backend failed to start. Check backend/app.py"
  exit 1
fi

echo "✅ Backend running (PID $BACKEND_PID)"

# Start frontend
echo ""
echo "🌐 Opening frontend..."
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  HackPortal is ready!"
echo "  Open: file://$(pwd)/frontend/dist/index.html"
echo "  OR serve: cd frontend && npx serve dist -p 3000"
echo ""
echo "  Demo Logins:"
echo "  Student: arjun@hack.com / pass123"
echo "  Admin:   admin@hack.com / admin123"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Press Ctrl+C to stop the backend"

# Open browser if possible
if command -v xdg-open &>/dev/null; then
  xdg-open "http://localhost:5002" 2>/dev/null
elif command -v open &>/dev/null; then
  open "http://localhost:5002" 2>/dev/null
fi

wait $BACKEND_PID
