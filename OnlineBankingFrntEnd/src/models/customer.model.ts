export interface Customer {
  customerId: number;
  user: User;
  ssn: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isVerified: boolean;
  // Add properties that components expect for backward compatibility
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface User {
  userId: number;
  username: string;
  password: string;
  role: Role;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  isActive: boolean;
  createdAt: Date;
  lastLogin?: Date;
  customerId?: number;
}

export interface Role {
  roleId: number;
  roleName: string;
  description?: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

// Extended customer interface for display purposes
export interface CustomerDisplay {
  customerId: number;
  username: string;
  ssn: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  city: string;
  state: string;
  postalCode: string;
  isActive: boolean;
  isVerified: boolean;
  createdAt: Date;
  lastLogin?: Date;
  roleName: string;
}