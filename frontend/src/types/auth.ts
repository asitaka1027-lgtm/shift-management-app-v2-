export type UserRole = 'ADMIN' | 'STAFF';

export type EmploymentType = 'HOUSEWIFE' | 'STUDENT' | 'OTHER';

export interface StaffProfile {
  id: string;
  employmentType: EmploymentType;
  hourlyWage: number;
  annualIncomeLimit: number;
  isActive: boolean;
  preferredWeeklyHours: number | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  staffProfile?: StaffProfile | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}
