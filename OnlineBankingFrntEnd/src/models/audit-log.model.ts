export interface AuditLog {
  id: number;
  action: string;
  tableName: string;
  recordId: number;
  oldValues?: any;
  newValues?: any;
  modifiedBy: string;
  modifiedAt: Date;
  ipAddress?: string;
}