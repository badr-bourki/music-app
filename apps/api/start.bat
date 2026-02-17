@echo off
REM Sahllik Music - Quick Start Script for Windows

echo 🎵 Sahllik Music - Backend Setup
echo =================================

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js not found. Please install from https://nodejs.org
    exit /b 1
)

echo ✅ Node.js version:
node --version
echo ✅ npm version:
npm --version

REM Navigate to api directory
cd apps\api
if %ERRORLEVEL% NEQ 0 exit /b 1

REM Check if .env exists
if not exist .env (
    echo.
    echo ⚠️  .env file not found!
    echo 📋 Creating .env from .env.example...
    copy .env.example .env
    echo ✅ .env created. Please edit it with your settings.
    echo.
    echo 📝 Important settings to update:
    echo    - MONGODB_URI: Your MongoDB connection string
    echo    - JWT_SECRET: A strong random secret
    echo    - CORS_ORIGIN: Your frontend URL
    echo.
)

REM Install dependencies if node_modules doesn't exist
if not exist node_modules (
    echo 📦 Installing dependencies...
    call npm install
    echo ✅ Dependencies installed
)

REM Create uploads directory if it doesn't exist
if not exist uploads (
    echo 📁 Creating uploads directory...
    mkdir uploads
    echo ✅ Uploads directory created
)

REM Check MongoDB
echo.
echo 🔍 Checking MongoDB connection...
echo    Make sure MongoDB is running:
echo    - Local Windows Service: Check Services app
echo    - Docker: docker run -d -p 27017:27017 mongo
echo.

REM Start the server
echo 🚀 Starting Sahllik Music API Server...
echo.
call npm run dev
