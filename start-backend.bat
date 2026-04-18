@echo off
echo Starting Online Banking Backend...
echo.
echo This will start the Spring Boot application on port 8080
echo.
cd onlineBanking
echo Building and starting the application...
call mvnw.cmd spring-boot:run
pause
