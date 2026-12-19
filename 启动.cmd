@echo off
chcp 65001 >nul
title 江岸纹样工坊 · 老街文创图案设计助手 #22
cd /d "%~dp0"
echo.
echo  江岸纹样工坊 · 启动本地服务（静态站点 + AI 生图代理）
echo  浏览器将打开： http://127.0.0.1:8123/index.html
echo  关闭本窗口即停止服务。
echo.
start "" "http://127.0.0.1:8123/index.html"
py "%~dp0tools\ai_proxy.py"