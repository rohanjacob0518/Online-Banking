@echo off
echo Testing Backend API for Customer Data...
echo.

echo Making GET request to http://localhost:8080/api/customers
echo.

curl -X GET "http://localhost:8080/api/customers" -H "Content-Type: application/json"

echo.
echo.
echo Test completed.
pause
