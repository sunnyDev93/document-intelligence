@echo off
REM Windows Docker Setup Script
REM Run this to set up and start the application with Docker

setlocal enabledelayedexpansion

REM Check if Docker is running
echo Checking Docker status...
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo ERROR: Docker is not running!
    echo.
    echo Please start Docker Desktop:
    echo 1. Open Docker Desktop from Start Menu
    echo 2. Wait for Docker to fully start
    echo 3. Run this script again
    echo.
    pause
    exit /b 1
)

echo Docker is running!
echo.

REM Create necessary directories
echo Creating directories...
if not exist "backend\uploads" mkdir backend\uploads

REM Create backend .env if doesn't exist
if not exist "backend\.env" (
    echo Creating backend\.env...
    (
        echo FLASK_APP=app.py
        echo FLASK_ENV=production
        echo SECRET_KEY=docker-secret-key-%RANDOM%
        echo DATABASE_URL=sqlite:///documents.db
        echo CORS_ORIGINS=http://localhost:3000,http://localhost
        echo UPLOAD_FOLDER=/app/uploads
    ) > backend\.env
    echo Created backend\.env - Add API keys for AI features
)

REM Create frontend .env if doesn't exist
if not exist "frontend\.env" (
    echo Creating frontend\.env...
    (
        echo VITE_API_URL=/api
        echo VITE_API_TIMEOUT=30000
        echo VITE_MAX_FILE_SIZE=16777216
        echo VITE_ALLOWED_EXTENSIONS=pdf,png,jpg,jpeg,gif,bmp,tiff
    ) > frontend\.env
)

REM Create .dockerignore files
if not exist "backend\.dockerignore" (
    (
        echo venv/
        echo __pycache__/
        echo *.pyc
        echo .env.local
        echo .pytest_cache/
        echo documents.db
        echo uploads/*
    ) > backend\.dockerignore
)

if not exist "frontend\.dockerignore" (
    (
        echo node_modules/
        echo dist/
        echo .env.local
        echo *.log
        echo .vite/
    ) > frontend\.dockerignore
)

echo.
echo Building Docker images...
docker-compose build

if %errorlevel% neq 0 (
    echo.
    echo ERROR: Failed to build Docker images!
    echo Check the error messages above.
    pause
    exit /b 1
)

echo.
echo Starting services...
docker-compose up -d

if %errorlevel% neq 0 (
    echo.
    echo ERROR: Failed to start services!
    pause
    exit /b 1
)

echo.
echo Waiting for services to start...
timeout /t 5 /nobreak >nul

echo.
echo ============================================================
echo     Document Intelligence Platform - Docker
echo ============================================================
echo.
echo Services are running!
echo.
echo Access URLs:
echo   Frontend:     http://localhost:3000
echo   Backend API:  http://localhost:5000
echo   Swagger Docs: http://localhost:5000/api/docs
echo   Health Check: http://localhost:5000/api/health
echo.
echo Commands:
echo   View logs:    docker-compose logs -f
echo   Stop:         docker-compose down
echo   Restart:      docker-compose restart
echo.
echo ============================================================
echo.
echo Opening browser...
start http://localhost:3000

echo.
echo Press any key to view logs (Ctrl+C to exit logs)...
pause >nul
docker-compose logs -f