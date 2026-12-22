@echo off
setlocal
cd /d "%~dp0"
set "SHOP_NODE=node"
where node >nul 2>nul
if errorlevel 1 for /d %%D in ("%ProgramFiles%\WindowsApps\OpenAI.CodexPrimaryRuntime.*") do if exist "%%D\dependencies\node\bin\node.exe" set "SHOP_NODE=%%D\dependencies\node\bin\node.exe"
"%SHOP_NODE%" start-local.mjs --cms %*
if errorlevel 1 pause
