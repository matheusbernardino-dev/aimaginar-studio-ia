@echo off
set "BASE_DIR=C:\AImaginar"
set "PY_DIR=%BASE_DIR%\Fooocus_win64_2-5-0\python_embeded"
set "PATH=%PY_DIR%;%PY_DIR%\Scripts;%PY_DIR%\Library\bin;%PATH%"

powershell -WindowStyle Hidden -Command "Start-Process -FilePath '%PY_DIR%\python.exe' -ArgumentList '-s Fooocus\entry_with_update.py --preset lightning --disable-in-browser' -WorkingDirectory '%BASE_DIR%\Fooocus_win64_2-5-0' -WindowStyle Hidden"
powershell -WindowStyle Hidden -Command "Start-Process -FilePath '%PY_DIR%\python.exe' -ArgumentList '\"%BASE_DIR%\server.py\"' -WorkingDirectory '%BASE_DIR%' -WindowStyle Hidden"
timeout /t 2 /nobreak >nul
start msedge --app=http://127.0.0.1:3000
