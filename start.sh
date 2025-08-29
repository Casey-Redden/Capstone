#!/bin/bash

echo "========================================"
echo "       Big Brain University"
echo "========================================"
echo

echo "[1/2] Starting backend server..."
osascript -e 'tell application "Terminal" to do script "cd \"'$(pwd)'/server\" && node server.js"'
sleep 3

echo
echo "[2/2] Starting frontend client..."
osascript -e 'tell application "Terminal" to do script "cd \"'$(pwd)'/client\" && npm start"'

echo
echo "========================================"
echo "   Applications Started Successfully!"
echo "========================================"
echo
echo "Backend:  http://localhost:8000"
echo "Frontend: http://localhost:3000"
echo
echo "Demo Accounts:"
echo "🧠 Admin:     admin@university.edu / Admin123! (will update to @bigbrain.edu)"
echo "🎓 Student:   john.doe@student.edu / student123 (will update to @bigbrain.edu)"
echo
echo "Press any key to exit..."
read -n 1 -s