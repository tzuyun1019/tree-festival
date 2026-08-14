@echo off
chcp 65001 >nul
title 允許手機連線到預覽伺服器
echo.
echo   這個工具會在 Windows 防火牆新增一條規則：
echo   允許同一個區域網路的裝置連到「連接埠 8123」（預覽伺服器）
echo.
echo   ※ 需要用「以系統管理員身分執行」開啟這個檔案
echo   ※ 只影響 8123 這個連接埠，DEMO 結束後可用下方指令移除：
echo      netsh advfirewall firewall delete rule name="校慶生命樹預覽"
echo.
pause

netsh advfirewall firewall add rule name="校慶生命樹預覽" dir=in action=allow protocol=TCP localport=8123

if %errorlevel%==0 (
  echo.
  echo   完成！現在手機可以連線了。
) else (
  echo.
  echo   失敗——請確認你是用「以系統管理員身分執行」開啟這個檔案。
)
echo.
pause
