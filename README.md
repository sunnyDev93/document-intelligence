# 📄 Document Intelligence Platform - Full Stack Application

<div align="center">
  <img src="https://img.shields.io/badge/Python-3.8+-blue?style=for-the-badge&logo=python" alt="Python">
  <img src="https://img.shields.io/badge/React-18.2.0-61dafb?style=for-the-badge&logo=react" alt="React">
  <img src="https://img.shields.io/badge/Flask-2.3.3-black?style=for-the-badge&logo=flask" alt="Flask">
  <img src="https://img.shields.io/badge/Docker-Ready-2496ed?style=for-the-badge&logo=docker" alt="Docker">
  <img src="https://img.shields.io/badge/Swagger-Enabled-85ea2d?style=for-the-badge&logo=swagger" alt="Swagger">
</div>

<div align="center">
  <h3>🚀 AI-Powered Document Processing & Data Extraction Platform</h3>
  <p>Extract structured data from PDFs, images, and documents using artificial intelligence</p>
</div>

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Installation & Setup](#-installation--setup)
  - [Windows (Batch Script)](#-windows-batch-script)
  - [Docker Setup](#-docker-setup)
  - [Unix/Linux/Mac](#-unixlinuxmac)
  - [Manual Setup](#-manual-setup)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Environment Variables](#-environment-variables)
- [Troubleshooting](#-troubleshooting)
- [Development](#-development)
- [Production Deployment](#-production-deployment)

---

## ✨ Features

### Core Functionality
- 📤 **Document Upload** - Drag-and-drop or click-to-upload interface
- 🤖 **AI Processing** - Automatic extraction using GPT/OpenRouter
- 📊 **Data Extraction** - Extract invoices, receipts, contracts data
- ✏️ **Data Editing** - Manual validation and correction
- 📈 **Confidence Scoring** - AI confidence indicators
- 📚 **Swagger API Docs** - Interactive API documentation

### Supported Formats
- PDF documents
- Images (PNG, JPG, JPEG, GIF, BMP, TIFF)
- Automatic OCR for scanned documents

---

## 🛠️ Tech Stack

### Backend
- **Framework:** Flask 2.3.3
- **Database:** SQLAlchemy + SQLite
- **API Docs:** Flask-RESTX (Swagger)
- **AI Integration:** OpenAI/OpenRouter
- **File Processing:** PyPDF2, Pillow

### Frontend
- **Framework:** React 18.2.0
- **Build Tool:** Vite 7.1.2
- **Styling:** Tailwind CSS 4.1.13
- **Icons:** Lucide React
- **HTTP Client:** Native Fetch API

### DevOps
- **Containerization:** Docker & Docker Compose
- **Web Server:** Nginx (production)
- **Process Manager:** Gunicorn (production)

---

## 📦 Prerequisites

### Required Software
- **Node.js** 18.0+ ([Download](https://nodejs.org/))
- **Python** 3.8+ ([Download](https://python.org/))
- **Git** ([Download](https://git-scm.com/))

### Optional (for Docker)
- **Docker Desktop** ([Download](https://docker.com/products/docker-desktop))

---

## 🚀 Quick Start

### Windows Users - Fastest Method

```batch
# Clone the repository
git clone https://github.com/yourusername/document-intelligence.git
cd document-intelligence

# Run with batch script (Recommended)
start.bat --setup
```

### Docker Users - One Command

```bash
# Clone and run with Docker
git clone https://github.com/yourusername/document-intelligence.git
cd document-intelligence
docker-compose up
```

---

## 📥 Installation & Setup

## 🪟 Windows (Batch Script)

### Method 1: Automatic Setup & Run

```batch
# First time setup (installs dependencies and runs)
start.bat --setup

# Subsequent runs (after setup)
start.bat
```

### Method 2: Using PowerShell

```powershell
# Option A: Use the setup script
.\docker-setup.bat

# Option B: Manual commands in two terminals
# Terminal 1 - Backend
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

### What the Batch Script Does:
1. ✅ Checks for Python, Node.js, npm
2. ✅ Creates Python virtual environment
3. ✅ Installs all dependencies
4. ✅ Creates .env files with defaults
5. ✅ Starts both frontend and backend
6. ✅ Opens browser automatically

---

## 🐳 Docker Setup

### Quick Docker Start

```bash
# 1. Ensure Docker Desktop is running (Windows/Mac)
# Check Docker status
docker --version
docker ps

# 2. Build and run with docker-compose
docker-compose build
docker-compose up

# Or use the Docker setup script
# Windows:
docker-setup.bat
```

### Docker Commands

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild images
docker-compose build --no-cache

# Clean everything
docker-compose down -v
docker system prune -f
```

### Docker Troubleshooting (Windows)

If you get "The system cannot find the file specified":

1. **Start Docker Desktop**
   ```batch
   # Make sure Docker Desktop is running
   # Look for the whale icon in system tray
   ```

2. **Check Docker Status**
   ```batch
   docker info
   ```

3. **If Docker isn't starting:**
   - Open Docker Desktop from Start Menu
   - Go to Settings > General
   - Enable "Start Docker Desktop when you log in"
   - Enable "Use WSL 2 based engine"

4. **Rebuild and Run**
   ```batch
   docker-compose down
   docker-compose build --no-cache
   docker-compose up
   ```

---

## 🔧 Manual Setup

### Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/document-intelligence.git
cd document-intelligence
```

### Step 2: Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Unix/Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env  # Or create manually

# Run backend
python app.py
```

### Step 3: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env  # Or create manually

# Run frontend
npm run dev
```

---

## 📁 Project Structure

```
document-intelligence/
├── backend/                 # Flask Backend API
│   ├── app.py              # Main application entry
│   ├── models.py           # Database models
│   ├── routes.py           # API routes
│   ├── swagger.py          # Swagger documentation
│   ├── config.py           # Configuration
│   ├── requirements.txt    # Python dependencies
│   ├── Dockerfile          # Backend Docker config
│   ├── services/           # Business logic
│   │   ├── document_service.py
│   │   └── extraction_service.py
│   └── utils/              # Utilities
│       ├── file_processors.py
│       └── validators.py
│
├── frontend/               # React Frontend
│   ├── src/
│   │   ├── App.jsx        # Main React component
│   │   ├── main.jsx       # Entry point
│   │   ├── components/    # React components
│   │   └── hooks/         # Custom hooks
│   ├── package.json       # Node dependencies
│   ├── vite.config.js     # Vite configuration
│   ├── Dockerfile         # Frontend Docker config
│   └── nginx.conf         # Nginx configuration
│
├── docker-compose.yml      # Docker Compose config
├── start.bat            # Windows batch script
├── docker-setup.bat       # Windows Docker setup
└── README.md              
```

---

## 🔗 Access Points

Once running, access the application at:

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:3000 | Main web interface |
| **Backend API** | http://localhost:5000 | API endpoint |
| **Swagger Docs** | http://localhost:5000/api/docs | Interactive API documentation |
| **Health Check** | http://localhost:5000/api/health | System status |

---

## 📚 API Documentation

### Swagger UI
Interactive API documentation available at: http://localhost:5000/api/docs

### Main Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/documents` | List all documents |
| POST | `/api/documents` | Upload new document |
| GET | `/api/documents/{id}` | Get document details |
| DELETE | `/api/documents/{id}` | Delete document |
| POST | `/api/documents/{id}/process` | Process document |
| PUT | `/api/documents/{id}/extracted-data` | Update extracted data |

### Example API Calls

```bash
# Upload document
curl -X POST http://localhost:5000/api/documents \
  -F "file=@invoice.pdf" \
  -F "auto_process=true"

# List documents
curl http://localhost:5000/api/documents

# Get document details
curl http://localhost:5000/api/documents/{document_id}
```

---

## 🔐 Environment Variables

### Backend (.env)

```env
# Flask Configuration
FLASK_APP=app.py
FLASK_ENV=development
SECRET_KEY=your-secret-key-change-in-production

# Database
DATABASE_URL=sqlite:///documents.db

# AI Configuration (Optional - for AI features)
OPENROUTER_API_KEY=your-openrouter-api-key
# OR
OPENAI_API_KEY=your-openai-api-key

# File Upload
UPLOAD_FOLDER=uploads
MAX_CONTENT_LENGTH=16777216  # 16MB

# CORS
CORS_ORIGINS=http://localhost:3000
```

### Frontend (.env)

```env
# API Configuration
VITE_API_URL=http://localhost:5000/api
VITE_API_TIMEOUT=30000

# Upload Configuration
VITE_MAX_FILE_SIZE=16777216
VITE_ALLOWED_EXTENSIONS=pdf,png,jpg,jpeg,gif,bmp,tiff
```

---

## 🐛 Troubleshooting

### Common Issues & Solutions

#### Windows Specific Issues

**Issue: "Python/Node.js is not recognized"**
```batch
# Add to PATH or reinstall with PATH option
# Or use full path: C:\Python39\python.exe
```

**Issue: "Cannot activate virtual environment"**
```batch
# Enable script execution
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

**Issue: "Port already in use"**
```batch
# Find and kill process
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

#### Docker Issues

**Issue: "Docker daemon is not running"**
```batch
# Windows: Start Docker Desktop
# Linux: sudo systemctl start docker
# Mac: Open Docker Desktop app
```

**Issue: "docker-compose: command not found"**
```bash
# Install Docker Compose
# It comes with Docker Desktop on Windows/Mac
# Linux: sudo apt-get install docker-compose
```

#### General Issues

**Issue: "Module not found"**
```bash
# Backend: Reinstall dependencies
pip install -r requirements.txt

# Frontend: Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Issue: "CORS error"**
```python
# Check backend CORS settings in config.py
CORS_ORIGINS = 'http://localhost:3000'
```

---

## 🆘 Support

### Useful Commands Reference

```bash
# Windows Quick Start
start.bat --setup        # First time
start.bat               # Regular run
docker-setup.bat          # Docker setup

# Docker Commands
docker-compose up         # Start all
docker-compose down       # Stop all
docker-compose logs -f    # View logs

# Manual Commands
python app.py            # Run backend
npm run dev              # Run frontend
```

