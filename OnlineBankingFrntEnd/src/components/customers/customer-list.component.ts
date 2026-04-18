import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CustomerService } from '../../services/customer.service';
import { CustomerDisplay } from '../../models/customer.model';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.css']
})
export class CustomerListComponent implements OnInit {
  customers: CustomerDisplay[] = [];
  filteredCustomers: CustomerDisplay[] = [];
  paginatedCustomers: CustomerDisplay[] = [];
  searchTerm = '';
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;

  // Delete modal
  showDeleteModal = false;
  customerToDelete: CustomerDisplay | null = null;

  constructor(private customerService: CustomerService) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  private loadCustomers(): void {
    this.customerService.getAllCustomersForDisplay().subscribe(customers => {
      this.customers = customers;
      this.filteredCustomers = customers;
      this.updatePagination();
    });
  }

  onSearch(): void {
    if (!this.searchTerm.trim()) {
      this.filteredCustomers = this.customers;
    } else {
      this.customerService.searchCustomersForDisplay(this.searchTerm).subscribe(customers => {
        this.filteredCustomers = customers;
      });
    }
    this.currentPage = 1;
    this.updatePagination();
  }

  private updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredCustomers.length / this.pageSize);
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedCustomers = this.filteredCustomers.slice(startIndex, endIndex);
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  confirmDelete(customer: CustomerDisplay): void {
    this.customerToDelete = customer;
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.customerToDelete = null;
  }

  deleteCustomer(): void {
    if (this.customerToDelete) {
      this.customerService.deleteCustomer(this.customerToDelete.customerId).subscribe(() => {
        this.loadCustomers();
        this.closeDeleteModal();
      });
    }
  }
}