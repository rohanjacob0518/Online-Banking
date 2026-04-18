# Online Banking System

A full-stack online banking application with Spring Boot backend and Angular frontend, featuring comprehensive customer management for employees.

## Features

### Backend (Spring Boot)
- RESTful API endpoints for customer management
- JPA/Hibernate with H2 database
- Role-based access control (Admin, Employee, Customer)
- Audit logging for all operations
- Data validation and error handling

### Frontend (Angular)
- Modern, responsive UI
- Employee dashboard for customer management
- Real-time data updates
- Search and filter functionality
- Inline editing capabilities

## Prerequisites

- Java 17 or higher
- Node.js 16 or higher
- Angular CLI 15 or higher
- Maven 3.6 or higher

## Project Structure

```
Final/
├── onlineBanking/                 # Spring Boot Backend
│   ├── src/main/java/
│   │   ├── controller/           # REST API controllers
│   │   ├── service/              # Business logic
│   │   ├── repository/           # Data access layer
│   │   ├── modal/                # Entity classes
│   │   └── dto/                  # Data transfer objects
│   └── src/main/resources/
│       ├── application.properties # Main configuration
│       ├── application-dev.properties # Development profile
│       └── data-init.sql         # Initial data setup
└── OnlineBankingFrntEnd/         # Angular Frontend
    ├── src/
    │   ├── components/           # Angular components
    │   ├── services/             # API services
    │   ├── models/               # TypeScript interfaces
    │   └── guards/               # Route guards
    └── package.json
```

## Getting Started

### 1. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd Final/onlineBanking
   ```

2. Start the Spring Boot application:
   ```bash
   ./mvnw spring-boot:run
   ```
   
   Or on Windows:
   ```bash
   mvnw.cmd spring-boot:run
   ```

3. The backend will start on `http://localhost:8080`

4. Access H2 database console at `http://localhost:8080/h2-console`
   - JDBC URL: `jdbc:h2:file:C:/data/banking`
   - Username: `banking`
   - Password: `1234`

### 2. Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd Final/OnlineBankingFrntEnd
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   ng serve
   ```

4. The frontend will be available at `http://localhost:4200`

## API Endpoints

### Customer Management

- `GET /api/customers` - Get all customers
- `GET /api/customers/{id}` - Get customer by ID
- `GET /api/customers/search?q={term}` - Search customers
- `POST /api/customers/register` - Register new customer
- `PUT /api/customers/{id}` - Update customer details
- `DELETE /api/customers/{id}` - Deactivate customer
- `PATCH /api/customers/{id}/verification` - Toggle verification status
- `PATCH /api/customers/{id}/status` - Toggle active status

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

## Customer Management Features

### For Employees

1. **View All Customers**: Display comprehensive customer information including:
   - Customer ID, Username, SSN (read-only)
   - Personal details (editable)
   - Contact information (editable)
   - Address details (editable)
   - Account status and verification status
   - Role and creation date

2. **Edit Customer Details**: Employees can edit:
   - First Name, Last Name
   - Email, Phone
   - Address, City, State, Postal Code
   
   **Note**: Username and SSN are read-only for security reasons

3. **Manage Customer Status**:
   - Toggle account verification status
   - Activate/deactivate customer accounts

4. **Search and Filter**: Real-time search functionality across customer data

### Security Features

- Role-based access control
- Username and SSN protection (read-only for employees)
- Audit logging for all operations
- Input validation and sanitization

## Database Schema

### Users Table
- `user_id` (Primary Key)
- `username` (Unique)
- `password`
- `first_name`, `last_name`
- `email` (Unique)
- `phone` (Unique)
- `role_id` (Foreign Key)
- `is_active`
- `created_at`, `last_login`
- `customer_id` (Foreign Key)

### Customers Table
- `customer_id` (Primary Key)
- `user_id` (Foreign Key to Users)
- `ssn`
- `address`, `city`, `state`, `postal_code`
- `is_verified`

### Roles Table
- `role_id` (Primary Key)
- `role_name` (ADMIN, EMPLOYEE, CUSTOMER)
- `description`

## Testing the Application

### 1. Backend Testing

1. Start the Spring Boot application
2. Use Postman or curl to test API endpoints:

```bash
# Get all customers
curl http://localhost:8080/api/customers

# Search customers
curl "http://localhost:8080/api/customers/search?q=john"

# Update customer (requires authentication)
curl -X PUT http://localhost:8080/api/customers/1 \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"john@example.com","phone":"1234567890","address":"123 Main St","city":"New York","state":"NY","postalCode":"10001"}'
```

### 2. Frontend Testing

1. Start the Angular application
2. Navigate to the employee dashboard
3. Test customer management features:
   - View customer list
   - Search for customers
   - Edit customer details
   - Toggle verification status
   - Toggle active status

## Default Users

The application comes with pre-configured users:

- **Admin**: `admin` / `admin123`
- **Employee**: `employee` / `password`
- **Customer**: `customer` / `password`

## Troubleshooting

### Common Issues

1. **Port Already in Use**: Change the port in `application.properties`
2. **Database Connection**: Ensure the data directory exists (`C:/data/banking`)
3. **CORS Issues**: Check if the backend is running on the correct port
4. **Angular Build Errors**: Clear node_modules and reinstall dependencies

### Logs

- Backend logs are displayed in the console
- Frontend errors are shown in the browser console
- Database queries are logged when `spring.jpa.show.sql=true`

## Development

### Adding New Features

1. **Backend**: Add new entities, services, and controllers
2. **Frontend**: Create new components and services
3. **Database**: Update schema and add migration scripts

### Code Style

- Follow Java naming conventions for backend
- Use TypeScript best practices for frontend
- Maintain consistent formatting and documentation

## Deployment

### Production

1. Build the Angular application: `ng build --prod`
2. Configure production database settings
3. Set appropriate security configurations
4. Use a production-grade application server

### Docker

Docker configuration can be added for containerized deployment.

## Support

For issues and questions:
1. Check the logs for error messages
2. Verify database connectivity
3. Ensure all services are running
4. Check network configuration and ports

## License

This project is for educational purposes. Please ensure compliance with relevant banking regulations before using in production.
