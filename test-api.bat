@echo off
echo Testing Online Banking API Endpoints...
echo.
echo Make sure the backend is running on http://localhost:8080
echo.

echo Testing GET /api/customers...
curl -s http://localhost:8080/api/customers
echo.
echo.

echo Testing search endpoint...
curl -s "http://localhost:8080/api/customers/search?q=customer"
echo.
echo.

echo Testing H2 console availability...
echo H2 Console should be available at: http://localhost:8080/h2-console
echo.

pause
