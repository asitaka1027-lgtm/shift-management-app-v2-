export type IncomeZone = 'SAFE' | 'WARNING' | 'DANGER';

export interface IncomeInfo {
  staffId: string;
  staffName: string;
  hourlyWage: number;
  annualIncomeLimit: number;
  totalPaidThisYear: number;
  expectedFutureIncome: number;
  expectedAnnualIncome: number;
  remaining: number;
  utilizationRate: number;
  zone: IncomeZone;
  pastShiftsCount?: number;
  futureShiftsCount?: number;
  year?: number;
}
