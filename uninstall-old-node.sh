#!/bin/bash

# Script to uninstall old Node.js version (v24.3.0) installed via Homebrew
# Note: Node.js is required by 'teleport', so we'll use --ignore-dependencies

set -e

echo "🔍 Checking current Node.js setup..."

# Load nvm
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

echo "Current Node.js versions:"
echo "  System (Homebrew): $(nvm use system > /dev/null 2>&1 && node --version || echo 'N/A')"
echo "  nvm default: $(nvm use default > /dev/null 2>&1 && node --version || echo 'N/A')"
echo ""

# Switch back to nvm version
nvm use default > /dev/null 2>&1

echo "⚠️  Warning: Node.js v24.3.0 is required by 'teleport' package."
echo "   Uninstalling it may break teleport functionality."
echo ""
read -p "Do you want to proceed with uninstalling? (y/N): " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Cancelled. Keeping old version."
    echo ""
    echo "💡 Your nvm version (24.4.1) will still be used by default"
    echo "   because it's configured in your ~/.zshrc"
    exit 0
fi

echo "🗑️  Uninstalling Node.js v24.3.0 from Homebrew..."
brew uninstall --ignore-dependencies node

if [ $? -eq 0 ]; then
    echo "✅ Old Node.js version uninstalled successfully!"
    echo ""
    echo "✅ Current active version:"
    node --version
    npm --version
    echo ""
    echo "💡 nvm's Node.js 24.4.1 is now your only Node.js installation"
else
    echo "❌ Failed to uninstall. You may need to run:"
    echo "   brew uninstall --ignore-dependencies node"
    exit 1
fi
