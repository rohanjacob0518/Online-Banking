@echo off
echo Starting Online Banking Frontend...
echo.
echo This will start the Angular application on port 4200
echo.
cd OnlineBankingFrntEnd
echo Installing dependencies...
call npm install
echo.
echo Starting the development server...
call ng serve
pause






