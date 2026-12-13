@echo off
setlocal
cd /d "%~dp0"
title Sandbox ML
if exist ".venv\Scripts\python.exe" (
    ".venv\Scripts\python.exe" start_lab.py
    goto finish
)
py -3.15 -V >nul 2>&1
if not errorlevel 1 (
    py -3.15 start_lab.py
    goto finish
)
python -V >nul 2>&1
if not errorlevel 1 (
    python start_lab.py
    goto finish
)
echo Pasang Python 3.15 dari https://www.python.org/downloads/ lalu buka START.bat lagi.
pause
exit /b 1
:finish
if errorlevel 1 (
    echo Sandbox ML belum berhasil dijalankan. Periksa pesan di atas.
    pause
    exit /b 1
)
