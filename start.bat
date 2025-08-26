@echo off
echo ========================================
echo       Big Brain University
echo ========================================
echo.

echo [1/2] Starting backend server...
start /D "server" cmd /k "title Big Brain University - Backend && node server.js"
timeout /t 3 /nobreak > nul

echo.
echo [2/2] Starting frontend client...
start /D "client" cmd /k "title Big Brain University - Frontend && npm start"

echo.
echo ========================================
echo   Applications Started Successfully!
echo ========================================
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:3000
echo.
echo Demo Accounts:
echo 🧠 Admin:     admin@university.edu / Admin123! (will update to @bigbrain.edu)
echo 🎓 Student:   john.doe@student.edu / student123 (will update to @bigbrain.edu)
echo.
echo Press any key to exit...
pause >nul