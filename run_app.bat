@echo off
TITLE Race Day Command - Tactical Deployment
echo ===================================================
echo   RACE DAY COMMAND : TACTICAL DEPLOYMENT SYSTEM
echo ===================================================
echo.
echo [1/3] Validating Environment...
if not exist node_modules (
    echo [!] Node modules missing. Initializing installation...
    call npm install
) else (
    echo [OK] Environment Validated.
)

echo.
echo [2/3] Initializing Command Center...
echo [INFO] Application will be available at http://localhost:5173 or http://localhost:5174
echo.

:: Start the browser automatically
start http://localhost:5173
start http://localhost:5174

echo [3/3] Launching Live Stream...
call npm run dev

pause
