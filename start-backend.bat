@echo off
echo Starting Exam Seating System - Spring Boot Backend (Port 5000)...
cd /d "%~dp0backend"
call mvnw.cmd spring-boot:run
pause
