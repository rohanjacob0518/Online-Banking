import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CustomerService } from '../../../services/customer.service';
import { CustomerDisplay } from '../../../models/customer.model';
import { Router } from '@angular/router';
import { NotificationService } from '../../../services/notification.service';

@Component({
  selector: 'app-employee-customers',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './employee-customers.component.html',
  styleUrls: ['./employee-customers.component.css']
})
export class EmployeeCustomersComponent implements OnInit {
  customers: CustomerDisplay[] = [];
  filteredCustomers: CustomerDisplay[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  searchTerm = '';
  
  // Customer details modal
  showCustomerModal = false;
  selectedCustomer: CustomerDisplay | null = null;
  
  // Confirmation dialog
  showConfirmDialog = false;
  confirmAction: 'activate' | 'deactivate' | null = null;
  customerToToggle: CustomerDisplay | null = null;
  
  // Edit functionality
  isEditing = false;
  editForm: FormGroup;
  editingCustomer: CustomerDisplay | null = null;
  editMessage = '';
  editMessageClass = '';

  constructor(
    private customerService: CustomerService,
    private router: Router,
    private formBuilder: FormBuilder,
    private notificationService: NotificationService
  ) {
    this.editForm = this.formBuilder.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[\+]?[1-9][\d]{0,15}$/)]],
      address: ['', [Validators.required, Validators.minLength(10)]],
      city: ['', [Validators.required]],
      state: ['', [Validators.required]],
      postalCode: ['', [Validators.required, Validators.pattern(/^\d{5}(-\d{4})?$/)]]
    });
  }

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.isLoading = true;
    this.errorMessage = '';
    
    this.customerService.getAllCustomersForDisplay().subscribe({
      next: (customers) => {
        console.log('Raw customers data from backend:', customers);
        
        // Log specific isActive data for each customer
        customers.forEach((customer, index) => {
          console.log(`Customer ${index + 1} - ID: ${customer.customerId}, Name: ${customer.firstName} ${customer.lastName}`);
          console.log(`  - isActive value:`, customer.isActive);
          console.log(`  - isActive type:`, typeof customer.isActive);
          console.log(`  - Full customer object:`, customer);
          
          // Additional debugging for the status display
          const statusText = customer.isActive ? 'Active' : 'Inactive';
          console.log(`  - Status display text: ${statusText}`);
          console.log(`  - Status class: ${this.getStatusClass(customer.isActive)}`);
        });
        
        this.customers = customers;
        this.filteredCustomers = customers;
        this.isLoading = false;
        
        // Log summary of active/inactive counts
        const activeCount = customers.filter(c => c.isActive).length;
        const inactiveCount = customers.filter(c => !c.isActive).length;
        console.log(`Customer Status Summary: ${activeCount} Active, ${inactiveCount} Inactive`);
        
      },
      error: (error) => {
        console.error('Error loading customers:', error);
        this.errorMessage = 'Failed to load customers. Please try again.';
        this.isLoading = false;
      }
    });
  }

  searchCustomers(): void {
    if (!this.searchTerm.trim()) {
      this.filteredCustomers = this.customers;
      return;
    }

    this.customerService.searchCustomersForDisplay(this.searchTerm).subscribe({
      next: (customers) => {
        this.filteredCustomers = customers;
      },
      error: (error) => {
        console.error('Error searching customers:', error);
        this.errorMessage = 'Failed to search customers. Please try again.';
      }
    });
  }



  toggleCustomerVerification(customer: CustomerDisplay): void {
    const newVerificationStatus = !customer.isVerified;
    
    this.customerService.toggleCustomerVerification(customer.customerId, newVerificationStatus).subscribe({
      next: (updatedCustomer) => {
        // Update the customer in both lists
        const customerIndex = this.customers.findIndex(c => c.customerId === customer.customerId);
        const filteredIndex = this.filteredCustomers.findIndex(c => c.customerId === customer.customerId);
        
        if (customerIndex !== -1) {
          this.customers[customerIndex].isVerified = newVerificationStatus;
        }
        
        if (filteredIndex !== -1) {
          this.filteredCustomers[filteredIndex].isVerified = newVerificationStatus;
        }
        
        this.errorMessage = '';
      },
      error: (error) => {
        console.error('Error toggling customer verification:', error);
        this.errorMessage = 'Failed to update customer verification status. Please try again.';
      }
    });
  }

  toggleCustomerActiveStatus(customer: CustomerDisplay): void {
    console.log("=== Customer Active Status Details ===");
    console.log("Customer ID:", customer.customerId);
    console.log("Customer Name:", customer.firstName, customer.lastName);
    console.log("isActive value:", customer.isActive);
    console.log("isActive type:", typeof customer.isActive);
    console.log("Full customer object:", customer);
    console.log("=====================================");
    
    this.customerToToggle = customer;
    this.confirmAction = customer.isActive ? 'deactivate' : 'activate';
    this.showConfirmDialog = true;
  }

  confirmToggleStatus(): void {
    if (!this.customerToToggle) return;
    
    // Determine the new status based on the action
    let newActiveStatus: boolean;
    if (this.confirmAction === 'activate') {
      newActiveStatus = true;
    } else if (this.confirmAction === 'deactivate') {
      newActiveStatus = false;
    } else {
      newActiveStatus = !this.customerToToggle.isActive;
    }
    
    // Clear any previous messages
    this.errorMessage = '';
    this.successMessage = '';
    
    console.log('Attempting to toggle customer status:', {
      customerId: this.customerToToggle.customerId,
      customerName: `${this.customerToToggle.firstName} ${this.customerToToggle.lastName}`,
      currentStatus: this.customerToToggle.isActive,
      newStatus: newActiveStatus,
      action: this.confirmAction
    });
    
    this.customerService.toggleCustomerStatus(this.customerToToggle.customerId, newActiveStatus).subscribe({
      next: (response) => {
        console.log('=== Backend Response for Status Update ===');
        console.log('Full response:', response);
        console.log('Response type:', typeof response);
        console.log('Response keys:', Object.keys(response));
        
        // Extract customer and accounts from response
        const updatedCustomer = response.customer;
        const updatedAccounts = response.accounts;
        
        console.log('Updated customer object:', updatedCustomer);
        console.log('Updated customer isActive:', updatedCustomer?.user?.isActive);
        console.log('Updated accounts:', updatedAccounts);
        console.log('==========================================');
        
        // Update the customer in both lists with the fresh data from backend
        const customerIndex = this.customers.findIndex(c => c.customerId === this.customerToToggle!.customerId);
        const filteredIndex = this.filteredCustomers.findIndex(c => c.customerId === this.customerToToggle!.customerId);
        
        if (customerIndex !== -1) {
          // Update the customer with the actual response data from backend
          this.customers[customerIndex] = {
            ...this.customers[customerIndex],
            isActive: updatedCustomer.user?.isActive ?? newActiveStatus
          };
        }
        
        if (filteredIndex !== -1) {
          // Update the filtered list with the actual response data from backend
          this.filteredCustomers[filteredIndex] = {
            ...this.filteredCustomers[filteredIndex],
            isActive: updatedCustomer.user?.isActive ?? newActiveStatus
          };
        }
        
        this.errorMessage = '';
        this.closeConfirmDialog();
        
        // Show success message with account status information
        
        const actionText = newActiveStatus ? 'activated' : 'deactivated';
        const accountActionText = newActiveStatus ? 'activated' : 'deactivated';
        
        if (updatedAccounts && updatedAccounts.length > 0) {
          this.successMessage = `Customer ${actionText} successfully. ${updatedAccounts.length} account(s) also ${accountActionText}.`;
        } else {
          this.successMessage = `Customer ${actionText} successfully.`;
        }
        
        // Clear success message after 5 seconds
        setTimeout(() => {
          this.successMessage = '';
        }, 5000);
      },
      error: (error) => {
        console.error('Error updating customer status:', error);
        this.errorMessage = 'Failed to update customer status. Please try again.';
        this.closeConfirmDialog();
      }
    });
  }

  closeConfirmDialog(): void {
    this.showConfirmDialog = false;
    this.confirmAction = null;
    this.customerToToggle = null;
  }

  viewCustomerDetails(customer: CustomerDisplay): void {
    this.selectedCustomer = customer;
    this.showCustomerModal = true;
  }

  closeCustomerModal(): void {
    this.showCustomerModal = false;
    this.selectedCustomer = null;
    this.cancelEdit();
  }

  startEdit(customer: CustomerDisplay | null): void {
    if (!customer) return;
    
    this.editingCustomer = customer;
    this.isEditing = true;
    this.editMessage = '';
    this.editMessageClass = '';
    
    // Populate the form with current customer data
    this.editForm.patchValue({
      firstName: customer.firstName,
      lastName: customer.lastName,
      email: customer.email,
      phone: customer.phone,
      address: customer.address?.street || '',
      city: customer.address?.city || '',
      state: customer.address?.state || '',
      postalCode: customer.address?.zipCode || ''
    });
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editingCustomer = null;
    this.editForm.reset();
    this.editMessage = '';
    this.editMessageClass = '';
  }

  saveCustomerDetails(): void {
    if (this.editForm.valid && this.editingCustomer) {
      const formData = this.editForm.value;
      
      // Prepare update data in the format expected by the backend
      const updateData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        postalCode: formData.postalCode
      };

      console.log('Sending update data to backend:', updateData);

      // Update customer profile using the correct endpoint
      this.customerService.updateCustomerProfile(this.editingCustomer.customerId, updateData).subscribe({
        next: (updatedCustomer) => {
          console.log('Customer updated successfully:', updatedCustomer);
          
          // Update the customer in both lists with the new data
          const customerIndex = this.customers.findIndex(c => c.customerId === this.editingCustomer!.customerId);
          const filteredIndex = this.filteredCustomers.findIndex(c => c.customerId === this.editingCustomer!.customerId);
          
          if (customerIndex !== -1) {
            // Update the customer object with new data
            this.customers[customerIndex] = {
              ...this.customers[customerIndex],
              firstName: updatedCustomer.user?.firstName || formData.firstName,
              lastName: updatedCustomer.user?.lastName || formData.lastName,
              email: updatedCustomer.user?.email || formData.email,
              phone: updatedCustomer.user?.phone || formData.phone,
              address: {
                ...this.customers[customerIndex].address,
                street: updatedCustomer.address || formData.address,
                city: updatedCustomer.city || formData.city,
                state: updatedCustomer.state || formData.state,
                zipCode: updatedCustomer.postalCode || formData.postalCode
              },
              city: updatedCustomer.city || formData.city,
              state: updatedCustomer.state || formData.state,
              postalCode: updatedCustomer.postalCode || formData.postalCode
            };
          }
          
          if (filteredIndex !== -1) {
            // Update the filtered list as well
            this.filteredCustomers[filteredIndex] = {
              ...this.filteredCustomers[filteredIndex],
              firstName: updatedCustomer.user?.firstName || formData.firstName,
              lastName: updatedCustomer.user?.lastName || formData.lastName,
              email: updatedCustomer.user?.email || formData.email,
              phone: updatedCustomer.user?.phone || formData.phone,
              address: {
                ...this.filteredCustomers[filteredIndex].address,
                street: updatedCustomer.address || formData.address,
                city: updatedCustomer.city || formData.city,
                state: updatedCustomer.state || formData.state,
                zipCode: updatedCustomer.postalCode || formData.postalCode
              },
              city: updatedCustomer.city || formData.city,
              state: updatedCustomer.state || formData.state,
              postalCode: updatedCustomer.postalCode || formData.postalCode
            };
          }
          
          // Update the selected customer if it's the same one
          if (this.selectedCustomer && this.editingCustomer) {
            if (this.selectedCustomer.customerId === this.editingCustomer.customerId) {
              const currentSelectedCustomer = this.selectedCustomer;
              this.selectedCustomer = {
                ...currentSelectedCustomer,
                firstName: updatedCustomer.user?.firstName || formData.firstName,
                lastName: updatedCustomer.user?.lastName || formData.lastName,
                email: updatedCustomer.user?.email || formData.email,
                phone: updatedCustomer.user?.phone || formData.phone,
                address: {
                  street: updatedCustomer.address || formData.address,
                  city: updatedCustomer.city || formData.city,
                  state: updatedCustomer.state || formData.state,
                  zipCode: updatedCustomer.postalCode || formData.postalCode,
                  country: (currentSelectedCustomer.address && currentSelectedCustomer.address.country) || 'USA'
                },
                city: updatedCustomer.city || formData.city,
                state: updatedCustomer.state || formData.state,
                postalCode: updatedCustomer.postalCode || formData.postalCode
              };
            }
          }
          
          this.editMessage = 'Customer details updated successfully!';
          this.editMessageClass = 'success';
          this.isEditing = false;
          this.editingCustomer = null;
          
          // Clear success message after 3 seconds
          setTimeout(() => {
            this.editMessage = '';
            this.editMessageClass = '';
          }, 3000);
        },
        error: (error) => {
          console.error('Error updating customer details:', error);
          this.editMessage = 'Failed to update customer details. Please try again.';
          this.editMessageClass = 'error';
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.editForm.controls).forEach(key => {
      const control = this.editForm.get(key);
      control?.markAsTouched();
    });
  }

  private showEditMessage(message: string, type: 'success' | 'error'): void {
    this.editMessage = message;
    this.editMessageClass = type;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.editForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  getFieldError(fieldName: string): string {
    const field = this.editForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) return `${this.getFieldLabel(fieldName)} is required.`;
      if (field.errors['email']) return 'Please enter a valid email address.';
      if (field.errors['minlength']) return `${this.getFieldLabel(fieldName)} must be at least ${field.errors['minlength'].requiredLength} characters.`;
      if (field.errors['pattern']) {
        if (fieldName === 'phone') return 'Please enter a valid phone number.';
        if (fieldName === 'postalCode') return 'Please enter a valid postal code (e.g., 12345 or 12345-6789).';
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      firstName: 'First Name',
      lastName: 'Last Name',
      email: 'Email',
      phone: 'Phone',
      address: 'Address',
      city: 'City',
      state: 'State',
      postalCode: 'Postal Code'
    };
    return labels[fieldName] || fieldName;
  }



  getStatusClass(isActive: boolean): string {
    console.log('getStatusClass called with isActive:', isActive, 'type:', typeof isActive);
    const result = isActive ? 'status-active' : 'status-inactive';
    console.log('getStatusClass returning:', result);
    return result;
  }

  getVerificationClass(isVerified: boolean): string {
    return isVerified ? 'verified' : 'pending';
  }

  // Helper method to get status text for debugging
  getStatusText(isActive: boolean): string {
    console.log('getStatusText called with isActive:', isActive, 'type:', typeof isActive);
    const result = isActive ? 'Active' : 'Inactive';
    console.log('getStatusText returning:', result);
    return result;
  }

  // Debug method to inspect customer data structure
  debugCustomerData(customer: CustomerDisplay): void {
    console.log('=== Customer Data Debug ===');
    console.log('Customer ID:', customer.customerId);
    console.log('Customer Name:', customer.firstName, customer.lastName);
    console.log('isActive value:', customer.isActive);
    console.log('isActive type:', typeof customer.isActive);
    console.log('Full customer object:', JSON.stringify(customer, null, 2));
    console.log('=====================================');
  }

  // Deactivate customer functionality
  deactivateCustomer(customer: CustomerDisplay): void {
    // Use the existing toggle functionality but force it to deactivate
    this.customerToToggle = customer;
    this.confirmAction = 'deactivate';
    this.showConfirmDialog = true;
  }

  // Activate customer functionality
  activateCustomer(customer: CustomerDisplay): void {
    // Use the existing toggle functionality but force it to activate
    this.customerToToggle = customer;
    this.confirmAction = 'activate';
    this.showConfirmDialog = true;
  }

  // Refresh all customers data from backend
  refreshAllCustomers(): void {
    this.isLoading = true;
    
    this.customerService.getAllCustomers().subscribe({
      next: (freshCustomers) => {
        console.log('=== Raw Backend Data from getAllCustomers ===');
        console.log('Fresh customers from backend:', freshCustomers);
        
        // Log the first customer's structure to understand the data format
        if (freshCustomers.length > 0) {
          console.log('First customer structure:', freshCustomers[0]);
          console.log('First customer isActive path:', freshCustomers[0]?.user?.isActive);
          console.log('First customer keys:', Object.keys(freshCustomers[0]));
          if (freshCustomers[0].user) {
            console.log('First customer user keys:', Object.keys(freshCustomers[0].user));
          }
        }
        
        this.customers = freshCustomers.map(customer => this.mapBackendCustomerToDisplay(customer));
        this.filteredCustomers = [...this.customers];
        this.isLoading = false;
        
        console.log('Mapped customers:', this.customers);
        console.log('==============================================');
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to refresh customer data. Please try again.';
      }
    });
  }

  // Map backend Customer object to CustomerDisplay for frontend
  private mapBackendCustomerToDisplay(backendCustomer: any): CustomerDisplay {
    return {
      customerId: backendCustomer.customerId,
      username: backendCustomer.user?.username || '',
      firstName: backendCustomer.user?.firstName || '',
      lastName: backendCustomer.user?.lastName || '',
      ssn: backendCustomer.ssn || '',
      email: backendCustomer.user?.email || '',
      phone: backendCustomer.user?.phone || '',
      address: {
        street: backendCustomer.address || '',
        city: backendCustomer.city || '',
        state: backendCustomer.state || '',
        zipCode: backendCustomer.postalCode || '',
        country: 'USA'
      },
      city: backendCustomer.city || '',
      state: backendCustomer.state || '',
      postalCode: backendCustomer.postalCode || '',
      isActive: backendCustomer.user?.isActive || false,
      isVerified: backendCustomer.isVerified || false,
      createdAt: backendCustomer.user?.createdAt || new Date(),
      lastLogin: backendCustomer.user?.lastLogin,
      roleName: backendCustomer.user?.role?.roleName || 'CUSTOMER'
    };
  }
}
