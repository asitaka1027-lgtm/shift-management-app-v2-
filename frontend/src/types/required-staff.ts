export interface RequiredStaffSetting {
  id: string;
  weekday: number; // 0=日曜, 1=月曜, ..., 6=土曜
  timeSlot: string; // 例: "09:00-12:00"
  requiredCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRequiredStaffRequest {
  weekday: number;
  timeSlot: string;
  requiredCount: number;
}
