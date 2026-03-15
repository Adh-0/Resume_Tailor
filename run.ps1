$root = $PSScriptRoot

Write-Host "Starting Resume Tailor..." -ForegroundColor Cyan

Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$root\backend'; Write-Host '[Backend]' -ForegroundColor Yellow; .\.venv\Scripts\uvicorn app.main:app --reload"
)

Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$root\frontend'; Write-Host '[Frontend]' -ForegroundColor Green; npm run dev"
)

Write-Host ""
Write-Host "  Backend  -> http://127.0.0.1:8000" -ForegroundColor Yellow
Write-Host "  Frontend -> http://localhost:5173"  -ForegroundColor Green
Write-Host ""
Write-Host "Close the spawned windows to stop the servers."
