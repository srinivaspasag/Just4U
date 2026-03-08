#!/bin/bash

# Script to install Node.js 24.4.1 using nvm
# Run this script in your terminal: bash install-node-24.4.1.sh

set -e

echo "🔍 Checking for nvm..."

# Check if nvm is already installed
if [ -s "$HOME/.nvm/nvm.sh" ]; then
    echo "✅ nvm found at ~/.nvm"
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
elif [ -s "$HOME/.config/nvm/nvm.sh" ]; then
    echo "✅ nvm found at ~/.config/nvm"
    export NVM_DIR="$HOME/.config/nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
else
    echo "📦 nvm not found. Installing nvm..."
    
    # Install nvm
    curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.0/install.sh | bash
    
    # Load nvm
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
    [ -s "$NVM_DIR/bash_completion" ] && \. "$NVM_DIR/bash_completion"
    
    echo "✅ nvm installed successfully!"
fi

# Verify nvm is loaded
if ! command -v nvm &> /dev/null; then
    echo "⚠️  nvm command not found. Loading nvm..."
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
fi

echo ""
echo "📥 Installing Node.js 24.4.1..."
nvm install 24.4.1

echo ""
echo "✅ Setting Node.js 24.4.1 as default..."
nvm use 24.4.1
nvm alias default 24.4.1

echo ""
echo "✅ Verification:"
node --version
npm --version

echo ""
echo "🎉 Node.js 24.4.1 installed successfully!"
echo ""
echo "💡 To use nvm in future terminal sessions, add this to your ~/.zshrc:"
echo "   export NVM_DIR=\"\$HOME/.nvm\""
echo "   [ -s \"\$NVM_DIR/nvm.sh\" ] && \. \"\$NVM_DIR/nvm.sh\""
echo "   [ -s \"\$NVM_DIR/bash_completion\" ] && \. \"\$NVM_DIR/bash_completion\""
