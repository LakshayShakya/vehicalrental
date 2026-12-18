@echo off
echo Starting Vehicle Rental System...
echo.
echo Starting Backend Server...
start "Backend Server" cmd /k "cd backend && python app.py"
timeout /t 3 /nobreak > nul
echo.
echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd frontend && npm start"
echo.
echo ========================================
echo Backend: http://localhost:5001
echo Frontend: http://localhost:3000
echo ========================================
echo.
echo Both servers are starting in separate windows.
echo Close those windows to stop the servers.
pause

