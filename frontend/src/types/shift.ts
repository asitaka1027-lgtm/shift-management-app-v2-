import { StaffProfileWithUser } from './staff';
import { User } from './auth';

export interface Shift {
  id: string;
  staffId: string;
  workDate: string;
  startTime: string;
  endTime: string;
  position: string | null;
  isFixed: boolean;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
  staff: StaffProfileWithUser;
  updater: {
    id: string;
    name: string;
  };
}

export interface CreateShiftRequest {
  staffId: string;
  workDate: string;
  startTime: string;
  endTime: string;
  position?: string;
  isFixed?: boolean;
}

export interface UpdateShiftRequest {
  staffId?: string;
  workDate?: string;
  startTime?: string;
  endTime?: string;
  position?: string;
  isFixed?: boolean;
}
