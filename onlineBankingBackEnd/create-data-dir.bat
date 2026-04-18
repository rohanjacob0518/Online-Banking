@echo off
echo Creating data directory for H2 database...
if not exist "C:\data" (
    mkdir "C:\data"
    echo Created directory: C:\data
) else (
    echo Directory C:\data already exists
)
echo.
echo Database will be stored at: C:\data\banking.mv.db
echo.
echo Press any key to continue...
pause > nul

