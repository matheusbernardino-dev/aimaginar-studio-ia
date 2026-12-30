@echo off
title Studio IA 3D - Launcher
echo A iniciar o Studio IA 3D...

start "Motor 3D (Porta 8000)" cmd /k "cd /d C:\AImaginar\Hunyuan3D-2 && call .venv\Scripts\activate.bat && python server_3d.py"
start "Interface React (Porta 5173)" cmd /k "cd /d C:\AImaginar\studio-ia && npm run dev"

echo A aguardar 5 segundos para abrir o browser...
timeout /t 5 /nobreak >nul
start http://localhost:5173/

echo Tudo iniciado! Podes minimizar as janelas dos servidores.
pause
