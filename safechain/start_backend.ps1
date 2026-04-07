Write-Host "🚀 Launching SafeChain Backend Infrastructure..." -ForegroundColor Cyan

# 1. Start MongoDB (assuming local)
# Write-Host "Checking for MongoDB local instance..." -ForegroundColor Yellow

# 2. Start AI Service (Python)
Write-Host "Starting Python AI Classifier Service (Port 8000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend/ai_service; python main.py"

# 3. Start Express API (Express)
Write-Host "Starting SafeChain Express API (Port 3001)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend/api; node server.js"

Write-Host "✅ Backend is active!" -ForegroundColor Cyan
Write-Host "Connect your MetaMask to Sepolia and refresh the frontend." -ForegroundColor White
