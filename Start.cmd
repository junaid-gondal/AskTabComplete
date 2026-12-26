@echo off
setlocal
cd /d "%~dp0"
set "PYTHON=%CD%\.venv\Scripts\python.exe"
if not exist "%PYTHON%" set "PYTHON=%CD%\..\.venv\Scripts\python.exe"
if not exist "%PYTHON%" (
  py -3.12 -m venv .venv
  if errorlevel 1 goto error
  set "PYTHON=%CD%\.venv\Scripts\python.exe"
)
"%PYTHON%" -m pip install -r requirements.txt
if errorlevel 1 goto error
ollama list | findstr /i "qwen2.5:3b" >nul
if errorlevel 1 (
  echo Open Ollama and run ollama pull qwen2.5:3b before asking questions.
  pause
)
echo Keep this window open. Visit http://127.0.0.1:8000 for a test page.
"%PYTHON%" -m uvicorn server:app --host 127.0.0.1 --port 8000
if errorlevel 1 goto error
exit /b
:error
echo Check the error above. If port 8000 is busy, stop the old server with Ctrl+C.
pause
