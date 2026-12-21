@echo off
setlocal
if "%~1"=="" (
  echo Drag the original Waystones Fabric 1.20.4 16.0.5 JAR onto patch.cmd.
  pause
  exit /b 1
)
where py >nul 2>&1
if errorlevel 1 (
  python "%~dp0patch.py" "%~f1"
) else (
  py -3 "%~dp0patch.py" "%~f1"
)
set "status=%errorlevel%"
pause
exit /b %status%
