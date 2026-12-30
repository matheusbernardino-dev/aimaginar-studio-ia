Set WshShell = CreateObject("WScript.Shell")

' 1. Inicia o motor 2D (Fooocus na porta 7865) escondido
WshShell.Run "cmd /c ""cd /d C:\AImaginar\Fooocus_win64_2-5-0 && run.bat --listen --port 7865""", 0, False

' 2. Inicia o motor 3D (Hunyuan3D-2 na porta 8000) escondido
WshShell.Run "cmd /c ""cd /d C:\AImaginar\Hunyuan3D-2 && call .venv\Scripts\activate.bat && python server_3d.py""", 0, False

' 3. Inicia o frontend React escondido
WshShell.Run "cmd /c ""cd /d C:\AImaginar\studio-ia && npm run dev""", 0, False

' Espera 8 segundos e abre o browser
WScript.Sleep 8000
WshShell.Run "http://localhost:5173/", 1, False
