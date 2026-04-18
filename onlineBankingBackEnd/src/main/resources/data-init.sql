-- Robust Data Initialization Script
-- This script handles existing data and prevents conflicts

-- Initialize roles only if they don't exist
MERGE INTO roles (role_id, role_name, description) KEY(role_name) VALUES (1, 'ADMIN', 'Administrator with full access');
MERGE INTO roles (role_id, role_name, description) KEY(role_name) VALUES (2, 'EMPLOYEE', 'Employee with limited access');
MERGE INTO roles (role_id, role_name, description) KEY(role_name) VALUES (3, 'CUSTOMER', 'Customer with basic access');

-- Create default admin user only if it doesn't exist
-- Using MERGE with username as the key, but excluding is_active to prevent overriding
MERGE INTO users (username, password, first_name, last_name, email, phone, role_id, created_at) 
KEY(username) VALUES ('admin', 'admin123', 'Admin', 'User', 'admin@bank.com', '1234567890', 1, CURRENT_TIMESTAMP);

-- Create default employee user only if it doesn't exist
MERGE INTO users (username, password, first_name, last_name, email, phone, role_id, created_at) 
KEY(username) VALUES ('employee', 'password', 'Default', 'Employee', 'employee@bank.com', '1234567891', 2, CURRENT_TIMESTAMP);

-- Create default customer user only if it doesn't exist
MERGE INTO users (username, password, first_name, last_name, email, phone, role_id, created_at) 
KEY(username) VALUES ('customer', 'password', 'Default', 'Customer', 'customer@bank.com', '1234567892', 3, CURRENT_TIMESTAMP);

-- Create an inactive customer user for testing only if it doesn't exist
MERGE INTO users (username, password, first_name, last_name, email, phone, role_id, created_at) 
KEY(username) VALUES ('inactive_customer', 'password', 'Inactive', 'Customer', 'inactive@bank.com', '1234567893', 3, CURRENT_TIMESTAMP);

-- Set default is_active values only for new users (those without is_active set)
-- This prevents overriding existing status changes
UPDATE users SET is_active = true 
WHERE username IN ('admin', 'employee', 'customer') 
  AND (is_active IS NULL OR is_active = true);

UPDATE users SET is_active = false 
WHERE username = 'inactive_customer' 
  AND (is_active IS NULL OR is_active = true);

