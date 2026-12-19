@echo off
chcp 65001 >nul
title 江岸纹样工坊 · 老街文创图案设计助手 #22
cd /d "%~dp0app"
echo.
echo  江岸纹样工坊 · 启动本地服务
echo  浏览器将打开： http://127.0.0.1:8123/index.html
echo  关闭本窗口即停止服务。
echo.
start "" "http://127.0.0.1:8123/index.html"
py -m http.server 8123 --bind 127.0.0.1