export interface User {
  userId: number;
  username: string;
  password?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: Role;
  isActive: boolean;
  createdAt: Date;
  lastLogin?: Date;
  customer?: Customer;
  // From LoginResponse - customer fields at root level
  customerId?: number;
  customerSsn?: string;
  customerAddress?: string;
  customerCity?: string;
  customerState?: string;
  customerPostalCode?: string;
  customerIsVerified?: boolean;
}

export interface Customer {
  customerId: number;
  ssn: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  isVerified: boolean;
}

export interface Role {
  roleId: number;
  roleName: string;
  description?: string;
}