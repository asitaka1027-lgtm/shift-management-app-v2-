import { User, EmploymentType } from './auth';

export interface StaffProfileWithUser {
  id: string;
  userId: string;
  employmentType: EmploymentType;
  hourlyWage: number;
  annualIncomeLimit: number;
  isActive: boolean;
  preferredWeeklyHours: number | null;
  createdAt: string;
  updatedAt: string;
  user: User;
}

export interface UpdateStaffRequest {
  name?: string;
  email?: string;
  employmentType?: EmploymentType;
  hourlyWage?: number;
  annualIncomeLimit?: number;
  isActive?: boolean;
  preferredWeeklyHours?: number | null;
}
