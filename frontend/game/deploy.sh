#!/bin/bash

# Coin Flip Game Frontend Deployment Script

echo "🚀 Starting deployment of Coin Flip Game Frontend..."

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    yarn install
fi

# Build the project
echo "🔨 Building project..."
yarn build

if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    echo "📁 Build files created in 'dist' directory"
    echo ""
    echo "🌐 To deploy:"
    echo "   - Upload the 'dist' folder to your hosting service"
    echo "   - Or run 'yarn preview' to test locally"
    echo ""
    echo "🎯 Ready for deployment!"
else
    echo "❌ Build failed!"
    exit 1
fi
