export interface Account {
  accountId: number;
  accountNumber: string;
  accountType: AccountType;
  balance: number;
  minBalance: number;
  status: AccountStatus;
  customerId: number;
  customerName?: string;
  openingDate: Date;
  interestRate?: number;
  customer?: any; // Backend includes full customer object
}

export enum AccountType {
  SAVINGS = 'SAVINGS',
  CHECKING = 'CURRENT',  // Changed from 'CHECKING' to 'CURRENT' to match database
  FIXED_DEPOSIT = 'FIXED_DEPOSIT'
  // Removed BUSINESS as it's not supported by the database
}

export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  FROZEN = 'FROZEN',
  CLOSED = 'CLOSED'
}
