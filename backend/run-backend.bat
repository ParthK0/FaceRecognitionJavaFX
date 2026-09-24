@echo off
echo ========================================================
echo   Starting AetherFace Spring Boot Backend
echo ========================================================

cd /d "%~dp0backend"

set "MAVEN_CMD=C:\Program Files\apache-maven-3.9.11\bin\mvn.cmd"

if not exist "%MAVEN_CMD%" (
    echo [ERROR] Maven not found at %MAVEN_CMD%
    echo Falling back to system 'mvn'...
    set "MAVEN_CMD=mvn"
)

echo Using Maven: %MAVEN_CMD%
"%MAVEN_CMD%" spring-boot:run
pause
