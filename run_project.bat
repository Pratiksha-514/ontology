@echo off
echo ========================================================
echo   ContextAI - Intelligent Context-Aware AI Assistant
echo   Final Year Project Launch Script
echo ========================================================

echo.
echo Starting FastAPI Backend on port 8000...
start cmd /k "cd backend && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

timeout /t 3 /nobreak >nul

echo Starting Vite React Frontend on port 5173...
start cmd /k "cd frontend && npm run dev"

echo.
echo ========================================================
echo   Both services started!
echo   - Backend API & Swagger: http://localhost:8000/docs
echo   - Frontend Web App:     http://localhost:5173
echo ========================================================
pause

