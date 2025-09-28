#!/bin/bash

echo "🚀 Protexa AI Shield Deployment Script"
echo "======================================"

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI not found. Installing..."
    npm install -g vercel
fi

echo ""
echo "📦 Building both applications..."

# Build app
echo "Building app..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ App build failed"
    exit 1
fi

# Build marketing
echo "Building marketing..."
npm run build:marketing
if [ $? -ne 0 ]; then
    echo "❌ Marketing build failed"
    exit 1
fi

echo ""
echo "✅ Both builds completed successfully!"
echo ""
echo "🌐 Next steps:"
echo "1. Go to https://vercel.com/dashboard"
echo "2. Create TWO separate projects:"
echo "   - Project 1: 'protexa-app' (for app.protexa.io)"
echo "   - Project 2: 'protexa-marketing' (for protexa.io)"
echo "3. For each project, use the settings from DEPLOYMENT.md"
echo ""
echo "📋 Quick reference:"
echo "App Project:"
echo "  - Build Command: npm run build"
echo "  - Output Directory: dist"
echo "  - Domain: app.protexa.io"
echo ""
echo "Marketing Project:"
echo "  - Build Command: npm run build:marketing"
echo "  - Output Directory: dist-marketing"
echo "  - Domain: protexa.io"
