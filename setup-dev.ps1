# Music Streaming + Learning Studio - Development Setup Script
Write-Host "Setting up Music Streaming + Learning Studio..." -ForegroundColor Green

# Install root dependencies
Write-Host "Installing root dependencies..." -ForegroundColor Yellow
npm install

# Setup Web App (Next.js)
Write-Host "Setting up web application..." -ForegroundColor Yellow
Set-Location "apps\web"
if (Test-Path "package.json") {
    npm install
    Write-Host "✓ Web app dependencies installed" -ForegroundColor Green
} else {
    Write-Host "✗ Web app package.json not found" -ForegroundColor Red
}
Set-Location "..\..\"

# Setup API (FastAPI)
Write-Host "Setting up API server..." -ForegroundColor Yellow
Set-Location "apps\api"
if (Test-Path "requirements.txt") {
    if (Test-Path "venv") {
        Write-Host "Virtual environment exists, activating..." -ForegroundColor Blue
        & ".\venv\Scripts\Activate.ps1"
        pip install -r requirements.txt
        Write-Host "✓ API dependencies installed" -ForegroundColor Green
    } else {
        Write-Host "Creating virtual environment..." -ForegroundColor Blue
        python -m venv venv
        & ".\venv\Scripts\Activate.ps1"
        pip install -r requirements.txt
        Write-Host "✓ Virtual environment created and dependencies installed" -ForegroundColor Green
    }
} else {
    Write-Host "✗ API requirements.txt not found" -ForegroundColor Red
}
Set-Location "..\..\"

Write-Host ""
Write-Host "Setup complete! 🎵" -ForegroundColor Green
Write-Host ""
Write-Host "To start development servers:" -ForegroundColor Cyan
Write-Host "  npm run dev        # Start both web and API servers" -ForegroundColor White
Write-Host "  npm run dev:web     # Start only web server (http://localhost:3000)" -ForegroundColor White
Write-Host "  npm run dev:api     # Start only API server (http://localhost:8000)" -ForegroundColor White
Write-Host ""
Write-Host "API Documentation will be available at: http://localhost:8000/docs" -ForegroundColor Cyan