@echo off
cd /d "%~dp0"
node scraper.js >> scraper.log 2>&1
