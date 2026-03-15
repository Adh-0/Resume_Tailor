# Resume Tailor

Resume Tailor is a small full-stack app for tailoring a resume to a job description with an AI-assisted workflow.

## Structure

- `backend/` - FastAPI app and AI workflow logic
- `frontend/` - React + Vite UI
- `run.ps1` - starts backend and frontend in separate PowerShell windows

## Local Setup

### Backend

1. Create and activate a virtual environment in `backend/`
2. Install the backend package and dependencies
3. Create `backend/.env` from `backend/.env.example`

Example:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -e .
```

### Frontend

```powershell
cd frontend
npm install
```

## Run

Start both apps:

```powershell
.\run.ps1
```

Or run them separately:

```powershell
cd backend
.\.venv\Scripts\uvicorn app.main:app --reload
```

```powershell
cd frontend
npm run dev
```

## Default Local URLs

- Backend: `http://127.0.0.1:8000`
- Frontend: `http://localhost:5173`

## Notes

- Do not commit `.env`
- Local database files and generated build artifacts are ignored by git
