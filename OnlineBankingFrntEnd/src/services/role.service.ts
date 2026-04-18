import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Role } from '../models/user.model';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private mockRoles: Role[] = [
    {
      id: 1,
      name: 'ADMIN',
      permissions: ['*']
    },
    {
      id: 2,
      name: 'EMPLOYEE',
      permissions: [
        'customers.read',
        'customers.write',
        'accounts.read',
        'accounts.write',
        'transactions.read',
        'transactions.write',
        'audit_logs.read'
      ]
    },
    {
      id: 3,
      name: 'CUSTOMER',
      permissions: [
        'accounts.read.own',
        'transactions.read.own',
        'transactions.create.own'
      ]
    }
  ];

  constructor() { }

  getAllRoles(): Observable<Role[]> {
    return of(this.mockRoles);
  }

  getRoleById(id: number): Observable<Role> {
    const role = this.mockRoles.find(r => r.id === id);
    if (!role) {
      throw new Error('Role not found');
    }
    return of(role);
  }

  createRole(role: Omit<Role, 'id'>): Observable<Role> {
    const newRole: Role = {
      ...role,
      id: Math.max(...this.mockRoles.map(r => r.id)) + 1
    };
    this.mockRoles.push(newRole);
    return of(newRole);
  }

  updateRole(id: number, role: Partial<Role>): Observable<Role> {
    const index = this.mockRoles.findIndex(r => r.id === id);
    if (index === -1) {
      throw new Error('Role not found');
    }
    this.mockRoles[index] = { ...this.mockRoles[index], ...role };
    return of(this.mockRoles[index]);
  }

  deleteRole(id: number): Observable<void> {
    const index = this.mockRoles.findIndex(r => r.id === id);
    if (index === -1) {
      throw new Error('Role not found');
    }
    this.mockRoles.splice(index, 1);
    return of();
  }
}