@echo off
setlocal
chcp 65001 >nul
title 管家控制台
node "%~dp0butler-console.mjs" %*
if errorlevel 1 (
  echo.
  echo 控制台启动失败。
  pause
)
endlocal