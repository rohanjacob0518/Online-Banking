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
}

export enum AccountType {
  SAVINGS = 'SAVINGS',
  CHECKING = 'CURRENT',
  FIXED_DEPOSIT = 'FIXED_DEPOSIT'
}

export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  FROZEN = 'FROZEN',
  CLOSED = 'CLOSED'
}
