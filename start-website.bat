@echo off
cd /d "%~dp0"
FOR /f "tokens=*" %%i IN ('fnm env --shell cmd') DO %%i
echo Starting RoomRevive AI...
echo Once ready, open http://localhost:5173/ in your browser.
call npm.cmd run dev
pause
