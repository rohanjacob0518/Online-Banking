export interface Transaction {
  transactionId: number;
  fromAccount?: Account;
  toAccount?: Account;
  amount: number;
  transactionType: TransactionType;
  status: TransactionStatus;
  description: string;
  initiatedBy?: User;
  createdAt: Date;
}

export interface TransactionForEmployee {
  transactionId: number;
  fromAccountNumber?: string;
  toAccountNumber?: string;
  customerName: string;
  transactionType: TransactionType;
  amount: number;
  status: TransactionStatus;
  description: string;
  createdAt: Date;
}

export interface CustomerTransaction extends Transaction {
  fromAccountId?: number;
  toAccountId?: number;
  fromAccountNumber?: string;
  toAccountNumber?: string;
}

export interface Account {
  accountId: number;
  accountNumber: string;
  customer?: Customer;
}

export interface Customer {
  customerId: number;
  user?: User;
}

export interface User {
  userId: number;
  firstName: string;
  lastName: string;
}

export enum TransactionType {
  TRANSFER = 'TRANSFER',
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL',
  UNKNOWN = 'UNKNOWN'
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  UNKNOWN = 'UNKNOWN'
}