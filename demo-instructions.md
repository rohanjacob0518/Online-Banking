# Online Banking System - Demo Instructions

This document provides step-by-step instructions to demonstrate the complete customer management functionality.

## Prerequisites

1. **Java 17+** installed and configured
2. **Node.js 16+** installed and configured
3. **Angular CLI 15+** installed globally (`npm install -g @angular/cli`)
4. **Maven 3.6+** installed and configured

## Step 1: Start the Backend

1. Open a command prompt/terminal
2. Navigate to the project directory:
   ```bash
   cd Final/onlineBanking
   ```
3. Start the Spring Boot application:
   ```bash
   # On Windows:
   mvnw.cmd spring-boot:run
   
   # On Linux/Mac:
   ./mvnw spring-boot:run
   ```
4. Wait for the application to start (you should see "Started OnlineBankingApplication")
5. The backend will be running on `http://localhost:8080`

## Step 2: Start the Frontend

1. Open a new command prompt/terminal
2. Navigate to the frontend directory:
   ```bash
   cd Final/OnlineBankingFrntEnd
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the Angular development server:
   ```bash
   ng serve
   ```
5. Wait for the application to compile and start
6. The frontend will be available at `http://localhost:4200`

## Step 3: Test the Customer Management System

### 3.1 Access the Application

1. Open your web browser
2. Navigate to `http://localhost:4200`
3. You should see the login page

### 3.2 Login as Employee

1. Use the default employee credentials:
   - **Username**: `employee`
   - **Password**: `password`
2. Click "Login"
3. You should be redirected to the employee dashboard

### 3.3 Navigate to Customer Management

1. In the employee dashboard, look for "Customer Management" or "Customers"
2. Click on it to access the customer list
3. You should see a table with customer information

### 3.4 View Customer Information

The customer table should display:
- Customer ID
- Username (read-only)
- SSN (read-only)
- First Name, Last Name
- Email, Phone
- Address, City, State, Postal Code
- Account Status (Active/Inactive)
- Verification Status (Verified/Pending)
- Role
- Created Date

### 3.5 Test Search Functionality

1. In the search box, type "customer" or "john"
2. The table should filter to show matching results
3. Clear the search to see all customers again

### 3.6 Edit Customer Details

1. Find a customer in the list
2. Click the "Edit" button for that customer
3. The row should switch to edit mode with input fields
4. Modify some details (e.g., change the email or phone)
5. Click "Save" to update the customer
6. Verify the changes are reflected in the table

### 3.7 Toggle Customer Verification

1. Find a customer with "Pending" verification status
2. Click the "Verify" button
3. The status should change to "Verified"
4. Click "Unverify" to change it back

### 3.8 Toggle Customer Status

1. Find an "Active" customer
2. Click the "Deactivate" button
3. The status should change to "Inactive"
4. Click "Activate" to change it back

## Step 4: Test Backend API Endpoints

### 4.1 Test Customer List Endpoint

```bash
curl http://localhost:8080/api/customers
```

Expected response: JSON array of customers

### 4.2 Test Search Endpoint

```bash
curl "http://localhost:8080/api/customers/search?q=customer"
```

Expected response: JSON array of matching customers

### 4.3 Test H2 Database Console

1. Open your browser
2. Navigate to `http://localhost:8080/h2-console`
3. Use these connection details:
   - JDBC URL: `jdbc:h2:file:C:/data/banking`
   - Username: `banking`
   - Password: `1234`
4. Click "Connect"
5. You should see the database tables and data

## Step 5: Verify Data Persistence

1. Stop the backend application (Ctrl+C)
2. Restart the backend application
3. Navigate to the customer management page
4. Verify that all customer data is still present
5. Verify that any changes made during editing are preserved

## Expected Results

### Frontend
- Customer table displays all customer information
- Search functionality works correctly
- Edit mode allows modification of editable fields
- Username and SSN remain read-only
- Status toggles work correctly
- Real-time updates reflect changes immediately

### Backend
- All API endpoints respond correctly
- Data is persisted in the H2 database
- CORS is properly configured for frontend communication
- Error handling works for invalid requests
- Audit logging captures all operations

## Troubleshooting

### Common Issues

1. **Backend won't start**
   - Check if port 8080 is available
   - Verify Java 17+ is installed
   - Check Maven configuration

2. **Frontend won't start**
   - Check if port 4200 is available
   - Verify Node.js and Angular CLI are installed
   - Clear node_modules and reinstall dependencies

3. **CORS errors**
   - Ensure backend is running on port 8080
   - Check WebConfig.java CORS configuration
   - Verify frontend is running on port 4200

4. **Database connection issues**
   - Ensure the data directory exists (`C:/data/banking`)
   - Check application-dev.properties configuration
   - Verify H2 database dependencies

5. **No customers displayed**
   - Check if data-init.sql ran successfully
   - Verify database tables exist
   - Check backend logs for errors

### Debug Steps

1. Check browser console for frontend errors
2. Check backend console for server errors
3. Verify database connectivity via H2 console
4. Test API endpoints directly with curl/Postman
5. Check network tab in browser dev tools for failed requests

## Success Criteria

The demo is successful when:
- ✅ Backend starts without errors
- ✅ Frontend starts without errors
- ✅ Employee can log in successfully
- ✅ Customer table displays all customer information
- ✅ Search functionality works
- ✅ Edit mode allows modification of editable fields
- ✅ Username and SSN remain read-only
- ✅ Status toggles work correctly
- ✅ Data persists after restart
- ✅ All API endpoints respond correctly

## Next Steps

After successful demonstration:
1. Explore additional features (audit logs, role management)
2. Test with different user roles
3. Add new customers through the registration endpoint
4. Implement additional business logic
5. Add unit tests and integration tests
