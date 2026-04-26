@echo off
echo Starting Multi-Cloud Storage Dashboard...
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo Error: Node.js is not installed or not in PATH.
    echo Please install Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

REM Start the server
echo Starting server on http://localhost:3000
echo Press Ctrl+C to stop the server
echo.
node combined-server.js

REM If server exits with error
if %ERRORLEVEL% neq 0 (
    echo.
    echo Server exited with error code %ERRORLEVEL%
    echo If port 3000 is already in use, try closing other applications or changing the PORT value in combined-server.js
    echo.
    pause
)