@echo off
cd /d "%~dp0"
if not exist .venv\Scripts\activate.bat (
  echo Creating virtual environment...
  python -m venv .venv
)
call .venv\Scripts\activate.bat
pip install -q -r backend\requirements.txt
echo Starting API at http://localhost:8000
uvicorn backend.main:app --reload --port 8000
