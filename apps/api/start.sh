#!/bin/bash
# Sahllik Music - Quick Start Script for development

echo "🎵 Sahllik Music - Backend Setup"
echo "================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js from https://nodejs.org"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo "✅ npm version: $(npm --version)"

# Navigate to api directory
cd "apps/api" || exit 1

# Check if .env exists
if [ ! -f .env ]; then
    echo ""
    echo "⚠️  .env file not found!"
    echo "📋 Creating .env from .env.example..."
    cp .env.example .env
    echo "✅ .env created. Please edit it with your settings."
    echo ""
    echo "📝 Important settings to update:"
    echo "   - MONGODB_URI: Your MongoDB connection string"
    echo "   - JWT_SECRET: A strong random secret"
    echo "   - CORS_ORIGIN: Your frontend URL"
    echo ""
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d node_modules ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo "✅ Dependencies installed"
fi

# Create uploads directory if it doesn't exist
if [ ! -d uploads ]; then
    echo "📁 Creating uploads directory..."
    mkdir uploads
    echo "✅ Uploads directory created"
fi

# Check MongoDB
echo ""
echo "🔍 Checking MongoDB connection..."
echo "   Make sure MongoDB is running:"
echo "   - Local: mongod"
echo "   - Docker: docker run -d -p 27017:27017 mongo"
echo ""

# Start the server
echo "🚀 Starting Sahllik Music API Server..."
echo ""
npm run dev
