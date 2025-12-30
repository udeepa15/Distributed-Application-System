#!/bin/bash

# Distributed Office System - Quick Start Script
# This script helps you set up the project quickly

echo "🏢 Distributed Office Application Management System"
echo "=================================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18 or higher."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm version: $(npm --version)"
echo ""

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

echo "✅ Frontend dependencies installed"
echo ""

# Install functions dependencies
echo "📦 Installing Firebase Functions dependencies..."
cd functions
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install functions dependencies"
    cd ..
    exit 1
fi

cd ..
echo "✅ Functions dependencies installed"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found"
    echo "📋 Creating .env from .env.example..."
    cp .env.example .env
    echo "✅ .env file created"
    echo ""
    echo "⚠️  IMPORTANT: Please edit .env file with your Firebase configuration!"
    echo ""
else
    echo "✅ .env file exists"
    echo ""
fi

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo "⚠️  Firebase CLI is not installed"
    echo "📦 Would you like to install it? (y/n)"
    read -r response
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        npm install -g firebase-tools
        echo "✅ Firebase CLI installed"
    else
        echo "⚠️  You'll need to install Firebase CLI later: npm install -g firebase-tools"
    fi
    echo ""
else
    echo "✅ Firebase CLI installed: $(firebase --version)"
    echo ""
fi

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "⚠️  Vercel CLI is not installed"
    echo "📦 Would you like to install it? (y/n)"
    read -r response
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        npm install -g vercel
        echo "✅ Vercel CLI installed"
    else
        echo "⚠️  You'll need to install Vercel CLI later: npm install -g vercel"
    fi
    echo ""
else
    echo "✅ Vercel CLI installed"
    echo ""
fi

echo "=================================================="
echo "🎉 Setup Complete!"
echo "=================================================="
echo ""
echo "📋 Next Steps:"
echo ""
echo "1. Configure Firebase:"
echo "   - Create a Firebase project at https://console.firebase.google.com"
echo "   - Edit .env with your Firebase configuration"
echo "   - Update .firebaserc with your project ID"
echo ""
echo "2. Start Development Server:"
echo "   npm run dev"
echo ""
echo "3. Deploy to Firebase:"
echo "   firebase login"
echo "   firebase deploy --only firestore:rules"
echo "   firebase deploy --only functions"
echo ""
echo "4. Deploy to Vercel:"
echo "   vercel login"
echo "   vercel"
echo ""
echo "📚 Documentation:"
echo "   - README.md - Project overview"
echo "   - DEPLOYMENT.md - Full deployment guide"
echo "   - SAMPLE_DATA.md - Test data and scenarios"
echo "   - QUICK_REFERENCE.md - Quick commands"
echo "   - PROJECT_SUMMARY.md - Complete project summary"
echo ""
echo "🚀 Happy coding!"
echo ""
