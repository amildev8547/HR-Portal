
export enum Role {
  EMPLOYEE = 'Employee',
  HR_ADMIN = 'HR/Admin',
}

export enum LeaveType {
  ANNUAL = 'Annual',
  SICK = 'Sick',
  CASUAL = 'Casual',
  UNPAID = 'Unpaid',
}

export enum LeaveStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
  department: string;
  jobTitle: string;
}

export interface LeaveRequest {
  id: string;
  userId: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  checkIn: string; // HH:mm:ss
  checkOut: string | null;
}

export interface Notification {
  id: string;
  message: string;
  read: boolean;
  timestamp: string;
}

export interface LeaveBalance {
    [LeaveType.ANNUAL]: number;
    [LeaveType.SICK]: number;
    [LeaveType.CASUAL]: number;
}

export type Page = 'dashboard' | 'attendance' | 'leave' | 'reports';
