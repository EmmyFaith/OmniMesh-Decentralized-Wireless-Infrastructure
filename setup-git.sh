#!/bin/bash

# OmniMesh Git Setup Script
# This script will help you initialize and push the project to GitHub

echo "🚀 Setting up OmniMesh Git repository..."

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first."
    exit 1
fi

# Initialize git repository
echo "📁 Initializing Git repository..."
git init

# Add remote repository
echo "🔗 Adding remote repository..."
git remote add origin https://github.com/EmmyFaith/OmniMesh-Decentralized-Wireless-Infrastructure.git

# Create .gitignore file
echo "📝 Creating .gitignore file..."
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
*/node_modules/

# Build outputs
dist/
build/
target/

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# IDE files
.vscode/
.idea/
*.swp
*.swo

# OS files
.DS_Store
Thumbs.db

# Logs
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Database
*.sqlite
*.db

# Coverage reports
coverage/
.nyc_output/

# Docker
.dockerignore

# Temporary files
tmp/
temp/

# Prisma
prisma/migrations/
!prisma/migrations/.gitkeep
EOF

# Create initial commit
echo "📦 Adding all files to Git..."
git add .

echo "💾 Creating initial commit..."
git commit -m "🚀 Initial commit: Complete OmniMesh decentralized wireless infrastructure scaffold

- Frontend: React 18 + TypeScript + Web3 integration
- Backend: Node.js + Express + Prisma ORM
- Smart Contracts: Stellar Soroban contracts
- Database: PostgreSQL schema and migrations
- Documentation: Complete API and deployment guides
- Testing: Jest framework for all components
- Deployment: Docker and Kubernetes configurations

Features:
- Hotspot registration and management
- Device connectivity and data tracking
- Token rewards system on Stellar
- Real-time network statistics
- Comprehensive API endpoints
- Responsive web interface"

# Push to GitHub
echo "⬆️  Pushing to GitHub repository..."
git push -u origin main

echo "✅ Successfully pushed OmniMesh project to GitHub!"
echo ""
echo "🌐 Repository URL: https://github.com/EmmyFaith/OmniMesh-Decentralized-Wireless-Infrastructure"
echo ""
echo "📋 Next steps:"
echo "1. Clone the repository: git clone https://github.com/EmmyFaith/OmniMesh-Decentralized-Wireless-Infrastructure.git"
echo "2. Install dependencies: npm run install:all"
echo "3. Set up environment variables"
echo "4. Run database migrations: npm run db:migrate"
echo "5. Deploy smart contracts: npm run contracts:deploy:testnet"
echo "6. Start development: npm run dev"
