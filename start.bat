@echo off

echo Starting Backend...
start cmd /k "cd /d C:\Users\Kamalesh\NextHire-Analytics\backend && uvicorn main:app --reload --port 8001"

timeout /t 3 >nul

echo Starting Frontend...
start cmd /k "cd /d C:\Users\Kamalesh\NextHire-Analytics\frontend && npm.cmd run dev"

echo.
echo NextHire Analytics Started!
pause