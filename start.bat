@echo off
REM ============================================
REM run-all.bat - Windows batch script
REM ============================================

setlocal enabledelayedexpansion

REM Configuration
set FRONTEND_DIR=frontend
set BACKEND_DIR=backend
set FRONTEND_PORT=3000
set BACKEND_PORT=5000

REM Colors (Windows 10+)
set RED=[91m
set GREEN=[92m
set YELLOW=[93m
set BLUE=[94m
set MAGENTA=[95m
set CYAN=[96m
set NC=[0m

REM Clear screen
cls

echo %CYAN%===============================================================%NC%
echo %GREEN%   Document Intelligence Platform - Full Stack Runner%NC%
echo %CYAN%===============================================================%NC%
echo.

REM Check requirements
echo %BLUE%[INFO]%NC% Checking requirements...

REM Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo %RED%[ERROR]%NC% Node.js is not installed. Please install Node.js 18+ first.
    pause
    exit /b 1
)

REM Check Python
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo %RED%[ERROR]%NC% Python is not installed. Please install Python 3.8+ first.
    pause
    exit /b 1
)

REM Check npm
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo %RED%[ERROR]%NC% npm is not installed. Please install npm first.
    pause
    exit /b 1
)

echo %GREEN%[SUCCESS]%NC% All requirements met!
echo.

REM Setup parameter check
if "%1"=="--setup" goto :setup
if "%1"=="-s" goto :setup
goto :start

:setup
REM Setup Backend
echo %BLUE%[INFO]%NC% Setting up backend...
cd %BACKEND_DIR%

REM Create virtual environment if it doesn't exist
if not exist "venv" (
    echo %BLUE%[INFO]%NC% Creating Python virtual environment...
    python -m venv venv
)

REM Activate virtual environment
echo %BLUE%[INFO]%NC% Activating virtual environment...
call venv\Scripts\activate.bat

REM Install Python dependencies
echo %BLUE%[INFO]%NC% Installing Python dependencies...
pip install -q --upgrade pip
pip install -q -r requirements.txt

REM Create .env file if it doesn't exist
if not exist ".env" (
    echo %BLUE%[INFO]%NC% Creating backend .env file...
    (
        echo # Flask Configuration
        echo FLASK_APP=app.py
        echo FLASK_ENV=development
        echo SECRET_KEY=dev-secret-key-change-in-production
        echo.
        echo # Database
        echo DATABASE_URL=sqlite:///documents.db
        echo.
        echo # File Upload
        echo UPLOAD_FOLDER=uploads
        echo MAX_CONTENT_LENGTH=16777216
        echo.
        echo # CORS
        echo CORS_ORIGINS=http://localhost:3000,http://localhost:5000
        echo.
        echo # AI/LLM Configuration - Add your API key
        echo # OPENROUTER_API_KEY=your-api-key-here
        echo # OPENAI_API_KEY=your-api-key-here
    ) > .env
    echo %YELLOW%[WARNING]%NC% Created .env file. Please add your API keys if you want AI features.
)

REM Create uploads directory
if not exist "uploads" mkdir uploads

cd ..
echo %GREEN%[SUCCESS]%NC% Backend setup complete!
echo.

REM Setup Frontend
echo %BLUE%[INFO]%NC% Setting up frontend...
cd %FRONTEND_DIR%

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo %BLUE%[INFO]%NC% Installing frontend dependencies...
    call npm install
)

REM Create .env file if it doesn't exist
if not exist ".env" (
    echo %BLUE%[INFO]%NC% Creating frontend .env file...
    (
        echo # API Configuration
        echo VITE_API_URL=http://localhost:5000/api
        echo VITE_API_TIMEOUT=30000
        echo.
        echo # Upload Configuration
        echo VITE_MAX_FILE_SIZE=16777216
        echo VITE_ALLOWED_EXTENSIONS=pdf,png,jpg,jpeg,gif,bmp,tiff
        echo.
        echo # Feature Flags
        echo VITE_ENABLE_AI_PROCESSING=true
        echo VITE_ENABLE_BULK_UPLOAD=false
        echo VITE_ENABLE_EXPORT=true
    ) > .env
)

cd ..
echo %GREEN%[SUCCESS]%NC% Frontend setup complete!
echo.

:start
REM Kill existing processes on ports
echo %BLUE%[INFO]%NC% Checking for existing processes...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :%BACKEND_PORT%') do (
    taskkill /F /PID %%a >nul 2>nul
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :%FRONTEND_PORT%') do (
    taskkill /F /PID %%a >nul 2>nul
)

REM Start Backend
echo %BLUE%[INFO]%NC% Starting backend server...
cd %BACKEND_DIR%
if exist "venv\Scripts\activate.bat" (
    start /b cmd /c "call venv\Scripts\activate.bat && python app.py > ..\backend.log 2>&1"
) else (
    start /b cmd /c "python app.py > ..\backend.log 2>&1"
)
cd ..

REM Wait for backend to start
echo %BLUE%[INFO]%NC% Waiting for backend to start...
timeout /t 5 /nobreak >nul

REM Start Frontend
echo %BLUE%[INFO]%NC% Starting frontend server...
cd %FRONTEND_DIR%
start /b cmd /c "npm run dev > ..\frontend.log 2>&1"
cd ..

REM Wait for frontend to start
echo %BLUE%[INFO]%NC% Waiting for frontend to start...
timeout /t 5 /nobreak >nul

REM Display status
cls
echo %CYAN%===============================================================%NC%
echo %GREEN%     Document Intelligence Platform - Running%NC%
echo %CYAN%===============================================================%NC%
echo.
echo %YELLOW%Frontend:%NC% http://localhost:%FRONTEND_PORT%
echo %YELLOW%Backend API:%NC% http://localhost:%BACKEND_PORT%
echo %YELLOW%Swagger Docs:%NC% http://localhost:%BACKEND_PORT%/api/docs
echo %YELLOW%Health Check:%NC% http://localhost:%BACKEND_PORT%/api/health
echo.
echo %CYAN%===============================================================%NC%
echo %MAGENTA%Press Ctrl+C to stop all services%NC%
echo %CYAN%===============================================================%NC%
echo.

REM Open browser
timeout /t 2 /nobreak >nul
start http://localhost:%FRONTEND_PORT%

REM Keep window open
pause >nul