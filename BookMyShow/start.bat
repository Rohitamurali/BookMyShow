@echo off
echo ========================================
echo  Book My Show - Starting Application
echo ========================================
echo.
echo Starting Server...
start "BMS Server" cmd /k "cd server && npm start"
timeout /t 3 /nobreak >nul
echo.
echo Starting Client...
start "BMS Client" cmd /k "cd client && npm run dev"
echo.
echo ========================================
echo  Application is starting...
echo  Server: http://localhost:5000
echo  Client: http://localhost:5173
echo ========================================
echo.
echo Press any key to exit this window (servers will continue running)
pause >nul

