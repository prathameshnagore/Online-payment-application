@echo off
echo Starting Wallet Payment Backend...
echo.
cd backend
call mvnw.cmd spring-boot:run
pause
