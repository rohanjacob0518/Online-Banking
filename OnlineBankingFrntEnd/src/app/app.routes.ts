import { Routes } from '@angular/router';
import { AuthGuard } from '../guards/auth.guard';
import { RoleGuard } from '../guards/role.guard';

import { LoginComponent } from '../components/login/login.component';
import { UnauthorizedComponent } from '../components/unauthorized/unauthorized.component';

import { AdminDashboardComponent } from '../components/dashboards/admin-dashboard.component';
import { EmployeeDashboardComponent } from '../components/dashboards/employee-dashboard.component';
import { CustomerDashboardComponent } from '../components/dashboards/customer-dashboard.component';

import { CustomerAccountsComponent } from '../components/customer/accounts/accounts.component';
import { TransactionHistoryComponent } from './components/customer/transaction-history/transaction-history.component';
import { TransferComponent } from '../components/customer/transfer/transfer.component';
import { DepositComponent } from '../components/customer/deposit/deposit.component';
import { ProfileComponent } from '../components/customer/profile/profile.component';
import { ChangePasswordComponent } from '../components/customer/change-password/change-password.component';

import { AdminCustomersComponent } from '../components/admin/customers/admin-customers.component';
import { AddCustomerComponent } from '../components/admin/add-customer/add-customer.component';
import { ManageCustomersComponent } from '../components/admin/manage-customers/manage-customers.component';
import { AdminTransactionsComponent } from '../components/admin/transactions/admin-transactions.component';
import { AdminAuditLogsComponent } from '../components/admin/audit-logs/admin-audit-logs.component';
import { EmployeeRegisterComponent } from '../components/admin/employee-register/employee-register.component';

import { EmployeeCustomersComponent } from '../components/employee/customers/employee-customers.component';
import { EmployeeAccountsComponent } from '../components/employee/accounts/employee-accounts.component';
import { EmployeeCreateAccountComponent } from '../components/employee/create-account/employee-create-account.component';
import { EmployeeTransactionsComponent } from '../components/employee/transactions/employee-transactions.component';
import { CustomerSearchComponent } from '../components/employee/customer-search/customer-search.component';
import { EmployeeAddCustomerComponent } from '../components/employee/add-customer/employee-add-customer.component';

import { CustomerListComponent } from '../components/customers/customer-list.component';
import { CustomerFormComponent } from '../components/customers/customer-form.component';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  
  { path: 'login', component: LoginComponent },
  { path: 'unauthorized', component: UnauthorizedComponent },

  {
    path: 'admin/dashboard',
    component: AdminDashboardComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'ADMIN' }
  },
  {
    path: 'admin/customers',
    component: ManageCustomersComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'ADMIN' }
  },
  {
    path: 'admin/manage-customers',
    component: ManageCustomersComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'ADMIN' }
  },
  {
    path: 'admin/add-customer',
    component: AddCustomerComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'ADMIN' }
  },
  {
    path: 'admin/transactions',
    component: AdminTransactionsComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'ADMIN' }
  },
  {
    path: 'admin/audit-logs',
    component: AdminAuditLogsComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'ADMIN' }
  },
  {
    path: 'admin/employee-register',
    component: EmployeeRegisterComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'ADMIN' }
  },

  {
    path: 'employee/dashboard',
    component: EmployeeDashboardComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'EMPLOYEE' }
  },
  {
    path: 'employee/customers',
    component: EmployeeCustomersComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'EMPLOYEE' }
  },
  {
    path: 'employee/add-customer',
    component: EmployeeAddCustomerComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'EMPLOYEE' }
  },
  {
    path: 'employee/accounts',
    component: EmployeeAccountsComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'EMPLOYEE' }
  },
  {
    path: 'employee/create-account',
    component: EmployeeCreateAccountComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'EMPLOYEE' }
  },
  {
    path: 'employee/transactions',
    component: EmployeeTransactionsComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'EMPLOYEE' }
  },
  {
    path: 'employee/customer-search',
    component: CustomerSearchComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'EMPLOYEE' }
  },

  {
    path: 'customer/dashboard',
    component: CustomerDashboardComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'CUSTOMER' }
  },
  { 
    path: 'customer/accounts', 
    component: CustomerAccountsComponent, 
    canActivate: [AuthGuard, RoleGuard], 
    data: { role: 'CUSTOMER' } 
  },
  { 
    path: 'customer/transactions', 
    component: TransactionHistoryComponent, 
    canActivate: [AuthGuard, RoleGuard], 
    data: { role: 'CUSTOMER' } 
  },
  { 
    path: 'customer/transfer', 
    component: TransferComponent, 
    canActivate: [AuthGuard, RoleGuard], 
    data: { role: 'CUSTOMER' } 
  },
  { 
    path: 'customer/deposit', 
    component: DepositComponent, 
    canActivate: [AuthGuard, RoleGuard], 
    data: { role: 'CUSTOMER' } 
  },
  {
    path: 'customer/profile',
    component: ProfileComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'CUSTOMER' }
  },
  {
    path: 'customer/change-password',
    component: ChangePasswordComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'CUSTOMER' }
  },


  {
    path: 'customers',
    component: CustomerListComponent,
    canActivate: [AuthGuard],
    data: { permission: 'customers' }
  },
  {
    path: 'customers/create',
    component: CustomerFormComponent
  },
  {
    path: 'customers/edit/:id',
    component: CustomerFormComponent,
    canActivate: [AuthGuard],
    data: { permission: 'customers' }
  },

  { path: '**', redirectTo: '/login' }
];
