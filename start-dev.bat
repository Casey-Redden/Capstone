@echo off
echo Starting Student Registration System...
echo.

echo [1/3] Setting up demo data...
cd server
node scripts\setupDemo.js
if errorlevel 1 (
    echo Failed to setup demo data
    pause
    exit /b 1
)

echo.
echo [2/3] Starting backend server...
start cmd /k "title Backend Server && node server.js"

echo.
echo [3/3] Starting frontend client...
cd ..\client
start cmd /k "title Frontend Client && npm start"

echo.
echo ========================================
echo   Student Registration System Started!
echo ========================================
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:3000
echo.
echo Demo Accounts:
echo Admin:    admin@university.edu / Admin123!
echo Student:  john.doe@student.edu / student123
echo.
echo Press any key to exit...
pause >nul