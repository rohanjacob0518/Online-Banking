import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CustomerService } from '../../../services/customer.service';
import { AuthService } from '../../../services/auth.service';
import { AuditLogService } from '../../../services/audit-log.service';
import { Customer, CustomerDisplay } from '../../../models/customer.model';

@Component({
  selector: 'app-admin-customers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-customers.component.html',
  styleUrls: ['./admin-customers.component.css']
})
export class AdminCustomersComponent implements OnInit {
  customers: CustomerDisplay[] = [];
  filteredCustomers: CustomerDisplay[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  // Form data for new customer
  newCustomer = {
    username: '',
    password: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    ssn: '',
    address: '',
    city: '',
    state: '',
    postalCode: ''
  };

  // Form data for editing customer
  editingCustomer: CustomerDisplay | null = null;
  editForm = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    ssn: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'USA'
  };

  searchTerm: string = '';

  constructor(
    private router: Router,
    private customerService: CustomerService,
    private authService: AuthService,
    private auditLogService: AuditLogService
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  // Load customers from backend
  loadCustomers(): void {
    this.isLoading = true;
    this.errorMessage = '';
    
    this.customerService.getAllCustomersForDisplay().subscribe({
      next: (customers) => {
        this.customers = customers;
        this.filteredCustomers = customers;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading customers:', error);
        this.errorMessage = 'Failed to load customers. Please try again.';
        this.isLoading = false;
      }
    });
  }

  // Add new customer
  addCustomer(): void {
    if (!this.newCustomer.username.trim() || !this.newCustomer.password.trim() ||
        !this.newCustomer.firstName.trim() || !this.newCustomer.lastName.trim() || 
        !this.newCustomer.email.trim() || !this.newCustomer.phone.trim() ||
        !this.newCustomer.ssn.trim() || !this.newCustomer.address.trim() ||
        !this.newCustomer.city.trim() || !this.newCustomer.state.trim() ||
        !this.newCustomer.postalCode.trim()) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }

    // Validate phone number format (10 digits)
    const phonePattern = /^\d{10}$/;
    if (!phonePattern.test(this.newCustomer.phone.trim())) {
      this.errorMessage = 'Phone number must be exactly 10 digits.';
      return;
    }

    // Validate SSN format (12 digits)
    const ssnPattern = /^\d{12}$/;
    if (!ssnPattern.test(this.newCustomer.ssn.trim())) {
      this.errorMessage = 'SSN must be exactly 12 digits.';
      return;
    }

    // Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(this.newCustomer.email.trim())) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    // Validate password format (at least 8 characters with one number and one special character)
    const passwordPattern = /^(?=.*[0-9])(?=.*[!@#$%^&*]).{8,}$/;
    if (!passwordPattern.test(this.newCustomer.password)) {
      this.errorMessage = 'Password must be at least 8 characters long and contain at least one number and one special character.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const customerData = {
      username: this.newCustomer.username.trim(),
      password: this.newCustomer.password.trim(),
      firstName: this.newCustomer.firstName.trim(),
      lastName: this.newCustomer.lastName.trim(),
      email: this.newCustomer.email.trim(),
      phone: this.newCustomer.phone.trim(),
      ssn: this.newCustomer.ssn.trim(),
      address: this.newCustomer.address.trim(),
      city: this.newCustomer.city.trim(),
      state: this.newCustomer.state.trim(),
      postalCode: this.newCustomer.postalCode.trim()
    };

    this.authService.registerCustomer(customerData).subscribe({
      next: (user) => {
        this.successMessage = 'Customer created successfully!';
        this.clearNewCustomerForm();
        this.loadCustomers(); // Reload to get updated list
        
        // Log the action to audit log
        this.logAuditAction('CREATE', 'customers', user.customer?.customerId || 0, 'Admin created new customer');
        
        setTimeout(() => {
          this.successMessage = '';
        }, 3000);
      },
      error: (error) => {
        console.error('Error creating customer:', error);
        this.errorMessage = 'Failed to create customer. Please try again.';
        this.isLoading = false;
      }
    });
  }

  // Start editing customer
  editCustomer(customer: CustomerDisplay): void {
    console.log('=== EDIT CUSTOMER DEBUG ===');
    console.log('Selected customer:', customer);
    console.log('Customer address object:', customer.address);
    console.log('Customer city:', customer.city);
    console.log('Customer state:', customer.state);
    console.log('Customer postalCode:', customer.postalCode);
    
    this.editingCustomer = customer;
    
    // Fix the mapping to use the correct fields
    this.editForm = {
      firstName: customer.firstName || '',
      lastName: customer.lastName || '',
      email: customer.email || '',
      phone: customer.phone || '',
      ssn: customer.ssn || '',
      // Use the root-level fields, not the nested address object
      address: typeof customer.address === 'string' ? customer.address : (customer.address?.street || ''),
      city: customer.city || (typeof customer.address === 'object' ? customer.address.city : ''),
      state: customer.state || (typeof customer.address === 'object' ? customer.address.state : ''),
      postalCode: customer.postalCode || (typeof customer.address === 'object' ? customer.address.zipCode : ''),
      country: typeof customer.address === 'object' ? customer.address.country : 'USA'
    };
    
    // Ensure no fields are empty or 'N/A' - provide default values for required fields
    if (!this.editForm.address || this.editForm.address === 'N/A' || this.editForm.address === 'Error') {
      this.editForm.address = 'Default Address';
    }
    if (!this.editForm.city || this.editForm.city === 'N/A' || this.editForm.city === 'Error') {
      this.editForm.city = 'Default City';
    }
    if (!this.editForm.state || this.editForm.state === 'N/A' || this.editForm.state === 'Error') {
      this.editForm.state = 'Default State';
    }
    if (!this.editForm.postalCode || this.editForm.postalCode === 'N/A' || this.editForm.postalCode === 'Error') {
      this.editForm.postalCode = '00000';
    }
    
    // Clean up all other fields
    Object.keys(this.editForm).forEach(key => {
      const value = this.editForm[key as keyof typeof this.editForm];
      if (value === 'N/A' || value === 'Error' || value === null || value === undefined) {
        this.editForm[key as keyof typeof this.editForm] = '';
      }
    });
    
    console.log('Edit form populated with:', this.editForm);
    console.log('=== END EDIT DEBUG ===');
  }

  // Save edited customer
  updateCustomer(): void {
    if (!this.editingCustomer) return;

    console.log('=== UPDATE CUSTOMER DEBUG ===');
    console.log('Edit form data:', this.editForm);
    
    // Check for 'N/A' or 'Error' values
    const invalidFields = Object.keys(this.editForm).filter(key => {
      const value = this.editForm[key as keyof typeof this.editForm];
      return value === 'N/A' || value === 'Error';
    });
    
    if (invalidFields.length > 0) {
      console.error('Invalid field values detected:', invalidFields);
      this.errorMessage = `Please fix invalid values in: ${invalidFields.join(', ')}`;
      return;
    }

    // Validate all required fields according to UpdateCustomerRequest DTO
    if (!this.editForm.firstName.trim() || !this.editForm.lastName.trim() || 
        !this.editForm.email.trim() || !this.editForm.phone.trim() ||
        !this.editForm.address.trim() || !this.editForm.city.trim() ||
        !this.editForm.state.trim() || !this.editForm.postalCode.trim()) {
      this.errorMessage = 'Please fill in all required fields (First Name, Last Name, Email, Phone, Address, City, State, Postal Code).';
      return;
    }

    // Validate phone number format (10 digits)
    const phonePattern = /^\d{10}$/;
    if (!phonePattern.test(this.editForm.phone.trim())) {
      this.errorMessage = 'Phone number must be exactly 10 digits.';
      return;
    }

    // Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(this.editForm.email.trim())) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const updateData = {
      firstName: (this.editForm.firstName || '').trim() || 'Default',
      lastName: (this.editForm.lastName || '').trim() || 'Name',
      email: (this.editForm.email || '').trim() || 'default@example.com',
      phone: (this.editForm.phone || '').trim() || '1234567890',
      address: (this.editForm.address || '').trim() || 'Default Address',
      city: (this.editForm.city || '').trim() || 'Default City',
      state: (this.editForm.state || '').trim() || 'Default State',
      postalCode: (this.editForm.postalCode || '').trim() || '00000'
    };

    console.log('Sending update data:', updateData);
    console.log('All fields populated:', Object.keys(updateData).every(key => updateData[key as keyof typeof updateData] && updateData[key as keyof typeof updateData].length > 0));

    this.customerService.updateCustomerDetails(this.editingCustomer.customerId, updateData).subscribe({
      next: (customer) => {
        this.successMessage = 'Customer updated successfully!';
        this.cancelEdit();
        this.loadCustomers(); // Reload to get updated list
        
        // Log the action to audit log
        this.logAuditAction('UPDATE', 'customers', customer.customerId, 'Admin updated customer details');
        
        setTimeout(() => {
          this.successMessage = '';
        }, 3000);
      },
      error: (error) => {
        console.error('Error updating customer:', error);
        this.errorMessage = 'Failed to update customer. Please try again.';
        this.isLoading = false;
      }
    });
  }

  // Cancel editing
  cancelEdit(): void {
    this.editingCustomer = null;
    this.editForm = {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      ssn: '',
      address: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'USA'
    };
  }

  // Delete customer
  deleteCustomer(customerId: number): void {
    if (confirm('Are you sure you want to delete this customer? This action cannot be undone.')) {
      this.isLoading = true;
      this.errorMessage = '';

      this.customerService.deleteCustomer(customerId).subscribe({
        next: () => {
          this.successMessage = 'Customer deleted successfully!';
          this.loadCustomers(); // Reload to get updated list
          
          // Log the action to audit log
          this.logAuditAction('DELETE', 'customers', customerId, 'Admin deleted customer');
          
          setTimeout(() => {
            this.successMessage = '';
          }, 3000);
        },
        error: (error) => {
          console.error('Error deleting customer:', error);
          this.errorMessage = 'Failed to delete customer. Please try again.';
          this.isLoading = false;
        }
      });
    }
  }

  // Search filter
  filterCustomers(): void {
    this.filteredCustomers = this.customers.filter(c =>
      c.firstName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      c.lastName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      c.phone.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  // Clear new customer form
  clearNewCustomerForm(): void {
    this.newCustomer = {
      username: '',
      password: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      ssn: '',
      address: '',
      city: '',
      state: '',
      postalCode: ''
    };
  }

  // Log audit actions
  private logAuditAction(action: string, tableName: string, recordId: number, description: string): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      // Note: In a real implementation, you would send this to the audit log service
      // For now, we'll just log to console
      console.log('Audit Log:', {
        action,
        tableName,
        recordId,
        modifiedBy: currentUser.username,
        timestamp: new Date()
      });
    }
  }
}
