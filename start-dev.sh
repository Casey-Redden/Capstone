#!/bin/bash

echo "Starting Student Registration System..."
echo

echo "[1/3] Setting up demo data..."
cd server
node scripts/setupDemo.js
if [ $? -ne 0 ]; then
    echo "Failed to setup demo data"
    read -p "Press any key to exit..."
    exit 1
fi

echo
echo "[2/3] Starting backend server..."
osascript -e 'tell application "Terminal" to do script "cd \"'$(pwd)'\" && node server.js"'

echo
echo "[3/3] Starting frontend client..."
cd ../client
osascript -e 'tell application "Terminal" to do script "cd \"'$(pwd)'\" && npm start"'

echo
echo "========================================"
echo "   Student Registration System Started!"
echo "========================================"
echo
echo "Backend:  http://localhost:8000"
echo "Frontend: http://localhost:3000"
echo
echo "Demo Accounts:"
echo "Admin:    admin@university.edu / Admin123!"
echo "Student:  john.doe@student.edu / student123"
echo
echo "Press any key to exit..."
read -n 1 -s