@echo off
echo ========================================
echo Building Wallet Payment Backend
echo ========================================
echo.

cd backend

echo Cleaning previous build...
call mvnw.cmd clean

echo.
echo Building project...
call mvnw.cmd install -DskipTests

echo.
echo ========================================
echo Build Complete!
echo ========================================
echo.
echo To run the application, use: start-backend.bat
echo Or run: mvnw.cmd spring-boot:run
echo.
pause
