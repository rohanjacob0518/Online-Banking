export interface Statement {
  id: number;
  userId: number;
  month: number; // 1-12
  year: number; // yyyy
  generatedAt: Date;
  url?: string; // backend generated pdf link
}
