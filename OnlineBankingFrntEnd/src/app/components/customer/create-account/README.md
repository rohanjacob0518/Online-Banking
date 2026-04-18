# Create Account Component

This component allows bank employees to create new bank accounts for customers with validation for minimum balance requirements.

## Features

- **Customer Selection**: Dropdown to select from existing customers
- **Account Type Support**: 
  - Savings Account (Minimum: ₹500)
  - Current Account (Minimum: ₹5,000)
  - Business Account (No minimum)
  - Fixed Deposit (Minimum: ₹10,000)
- **Form Validation**: 
  - Required field validation
  - Minimum balance validation based on account type
  - IFSC code format validation (4 letters + 0 + 6 alphanumeric)
- **Real-time Feedback**: Visual indicators for form validation
- **Audit Logging**: All account creation actions are logged to audit_logs table
- **Responsive Design**: Mobile-friendly interface

## Usage

1. Navigate to `/customer/create-account`
2. Select a customer from the dropdown
3. Choose account type
4. Enter initial deposit (must meet minimum balance requirement)
5. Provide IFSC code and branch information
6. Submit the form

## API Integration

The component integrates with the Spring Boot backend:
- **POST** `/api/accounts` - Creates new account
- **GET** `/api/customers` - Retrieves customer list
- **POST** `/api/audit-logs` - Logs account creation action

## Validation Rules

- **Savings Account**: Minimum ₹500
- **Current Account**: Minimum ₹5,000  
- **Fixed Deposit**: Minimum ₹10,000
- **Business Account**: No minimum requirement
- **IFSC Code**: Must match pattern `^[A-Z]{4}0[A-Z0-9]{6}$`

## Dependencies

- Angular Reactive Forms
- Account Service
- Customer Service
- Audit Log Service
- Auth Service

## Styling

The component uses modern CSS with:
- Gradient backgrounds
- Box shadows
- Responsive grid layout
- Hover effects
- Form validation styling
- Mobile-first responsive design
