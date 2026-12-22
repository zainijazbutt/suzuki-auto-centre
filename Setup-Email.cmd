@echo off
setlocal
cd /d "%~dp0"
set "SHOP_PS=pwsh"
where pwsh >nul 2>nul
if errorlevel 1 for /d %%D in ("%ProgramFiles%\WindowsApps\OpenAI.CodexPrimaryRuntime.*") do if exist "%%D\dependencies\native\powershell\pwsh.exe" set "SHOP_PS=%%D\dependencies\native\powershell\pwsh.exe"
"%SHOP_PS%" -NoProfile -File ".\Setup-Email.ps1"
pause
