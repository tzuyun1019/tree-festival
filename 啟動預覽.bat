@echo off
chcp 65001 >nul
title 校慶生命樹 - 預覽伺服器
echo.
echo   校慶生命樹 預覽伺服器啟動中...
echo.
echo   學生端：http://localhost:8123/index.html
echo   大螢幕：http://localhost:8123/screen.html
echo   大螢幕(示範森林)：http://localhost:8123/screen.html?demo=40
echo.
echo   ※ 關閉這個黑色視窗就會停止伺服器
echo.
start "" http://localhost:8123/index.html
powershell -ExecutionPolicy Bypass -File "%~dp0serve.ps1" 8123
pause
