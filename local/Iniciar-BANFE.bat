@echo off
rem Abre la copia local. Para apagarla, cierra esta ventana.
title BANFE-2, copia local
if not exist "%~dp0aplicacion\index.html" goto incompleta
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "%~dp0servidor.ps1"
if errorlevel 1 pause
exit /b

:incompleta
echo Faltan archivos. Extrae la carpeta completa del ZIP y abre Iniciar-BANFE.bat desde ella.
pause
