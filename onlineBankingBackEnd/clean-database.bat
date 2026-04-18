@echo off
echo Database Cleanup Script
echo ======================
echo.
echo This script will remove the existing H2 database files.
echo WARNING: This will delete ALL existing data!
echo.
set /p confirm="Are you sure you want to continue? (y/N): "
if /i "%confirm%"=="y" (
    echo.
    echo Removing database files...
    if exist "C:\data\banking.mv.db" (
        del "C:\data\banking.mv.db"
        echo Removed: C:\data\banking.mv.db
    )
    if exist "C:\data\banking.trace.db" (
        del "C:\data\banking.trace.db"
        echo Removed: C:\data\banking.trace.db
    )
    echo.
    echo Database files removed successfully.
    echo Restart the application to recreate the database with fresh data.
) else (
    echo.
    echo Operation cancelled.
)
echo.
pause
