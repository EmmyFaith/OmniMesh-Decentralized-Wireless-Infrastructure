@echo off
REM OmniMesh Git Setup Script for Windows
REM This script will help you initialize and push project to GitHub

echo 🚀 Setting up OmniMesh Git repository...

REM Check if git is installed
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Git is not installed. Please install Git first.
    pause
    exit /b 1
)

REM Initialize git repository
echo 📁 Initializing Git repository...
git init

REM Add remote repository
echo 🔗 Adding remote repository...
git remote add origin https://github.com/EmmyFaith/OmniMesh-Decentralized-Wireless-Infrastructure.git

REM Create .gitignore file
echo 📝 Creating .gitignore file...
(
echo # Dependencies
echo node_modules/
echo */node_modules/
echo.
echo # Build outputs
echo dist/
echo build/
echo target/
echo.
echo # Environment variables
echo .env
echo .env.local
echo .env.development.local
echo .env.test.local
echo .env.production.local
echo.
echo # IDE files
echo .vscode/
echo .idea/
echo *.swp
echo *.swo
echo.
echo # OS files
echo .DS_Store
echo Thumbs.db
echo.
echo # Logs
echo logs/
echo *.log
echo npm-debug.log*
echo yarn-debug.log*
echo yarn-error.log*
echo.
echo # Database
echo *.sqlite
echo *.db
echo.
echo # Coverage reports
echo coverage/
echo .nyc_output/
echo.
echo # Docker
echo .dockerignore
echo.
echo # Temporary files
echo tmp/
echo temp/
echo.
echo # Prisma
echo prisma/migrations/
echo !prisma/migrations/.gitkeep
) > .gitignore

REM Create initial commit
echo 📦 Adding all files to Git...
git add .

echo 💾 Creating initial commit...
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

REM Push to GitHub
echo ⬆️  Pushing to GitHub repository...
git push -u origin main

echo ✅ Successfully pushed OmniMesh project to GitHub!
echo.
echo 🌐 Repository URL: https://github.com/EmmyFaith/OmniMesh-Decentralized-Wireless-Infrastructure
echo.
echo 📋 Next steps:
echo 1. Clone repository: git clone https://github.com/EmmyFaith/OmniMesh-Decentralized-Wireless-Infrastructure.git
echo 2. Install dependencies: npm run install:all
echo 3. Set up environment variables
echo 4. Run database migrations: npm run db:migrate
echo 5. Deploy smart contracts: npm run contracts:deploy:testnet
echo 6. Start development: npm run dev

pause
