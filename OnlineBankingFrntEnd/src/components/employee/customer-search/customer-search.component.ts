import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomerService } from '../../../services/customer.service';
import { Customer } from '../../../models/customer.model';

@Component({
  selector: 'app-customer-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-search.component.html',
  styleUrls: ['./customer-search.component.css']
})
export class CustomerSearchComponent implements OnInit {
  customers: Customer[] = [];
  filteredCustomers: Customer[] = [];
  isLoading = false;
  errorMessage = '';
  noRecordsFound = false;

  // Search filters
  searchFilters = {
    name: '',
    ssn: '',
    status: '',
    city: ''
  };

  // Status options
  statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' }
  ];

  constructor(private customerService: CustomerService) {}

  ngOnInit(): void {
    this.loadAllCustomers();
  }

  loadAllCustomers(): void {
    this.isLoading = true;
    this.errorMessage = '';
    
    this.customerService.getAllCustomers().subscribe({
      next: (customers: Customer[]) => {
        this.customers = customers;
        this.filteredCustomers = customers;
        this.noRecordsFound = customers.length === 0;
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error loading customers:', error);
        this.errorMessage = 'Failed to load customers. Please try again.';
        this.isLoading = false;
      }
    });
  }

  searchCustomers(): void {
    this.isLoading = true;
    this.errorMessage = '';
    
    // Call the advanced search API
    this.customerService.advancedSearchCustomers(
      this.searchFilters.name,
      this.searchFilters.ssn,
      this.searchFilters.status,
      this.searchFilters.city
    ).subscribe({
      next: (customers: Customer[]) => {
        this.filteredCustomers = customers;
        this.noRecordsFound = customers.length === 0;
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error searching customers:', error);
        this.errorMessage = 'Failed to search customers. Please try again.';
        this.isLoading = false;
      }
    });
  }

  clearFilters(): void {
    this.searchFilters = {
      name: '',
      ssn: '',
      status: '',
      city: ''
    };
    this.loadAllCustomers();
  }

  getStatusClass(status: boolean): string {
    return status ? 'status-active' : 'status-inactive';
  }

  getStatusText(status: boolean): string {
    return status ? 'Active' : 'Inactive';
  }

  formatDate(date: Date): string {
    if (!date) return 'N/A';
    try {
      return date.toLocaleDateString();
    } catch {
      return 'Invalid Date';
    }
  }

  viewCustomerAccounts(customerId: number): void {
    // Navigate to employee accounts page with customer filter
    // This will show all accounts for the specific customer
    window.open(`/employee/accounts?customerId=${customerId}`, '_blank');
  }
}
