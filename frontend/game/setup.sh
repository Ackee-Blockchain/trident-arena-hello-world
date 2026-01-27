#!/bin/bash

# Coin Flip Game Frontend Setup Script

echo "🎯 Setting up Coin Flip Game Frontend..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16 or higher."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ Node.js version 16 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Check if yarn is installed
if ! command -v yarn &> /dev/null; then
    echo "📦 Installing Yarn..."
    npm install -g yarn
fi

echo "✅ Yarn version: $(yarn --version)"

# Install dependencies
echo "📦 Installing dependencies..."
yarn install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully!"
    echo ""
    echo "🚀 Setup complete! You can now:"
    echo "   - Run 'yarn dev' to start development server"
    echo "   - Run 'yarn build' to build for production"
    echo "   - Run 'yarn test' to run tests"
    echo ""
    echo "🎮 Happy coding!"
else
    echo "❌ Failed to install dependencies. Please check the error messages above."
    exit 1
fi
