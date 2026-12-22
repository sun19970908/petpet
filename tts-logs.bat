@echo off
rem Show TTS/GSV logs since the current pet launch marker, then follow new output.
start "TTS logs" powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\tts-logs.ps1"