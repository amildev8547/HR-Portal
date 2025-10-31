
import { User, Role, LeaveRequest, LeaveStatus, LeaveType, AttendanceRecord, Notification, LeaveBalance } from './types';

export const MOCK_USERS: User[] = [
  { id: 'user-1', name: 'Alice Johnson', email: 'alice@example.com', role: Role.EMPLOYEE, avatar: 'https://picsum.photos/seed/alice/100/100', department: 'Engineering', jobTitle: 'Frontend Developer' },
  { id: 'user-2', name: 'Bob Williams', email: 'bob@example.com', role: Role.EMPLOYEE, avatar: 'https://picsum.photos/seed/bob/100/100', department: 'Design', jobTitle: 'UI/UX Designer' },
  { id: 'user-hr', name: 'Charlie Brown', email: 'charlie@example.com', role: Role.HR_ADMIN, avatar: 'https://picsum.photos/seed/charlie/100/100', department: 'Human Resources', jobTitle: 'HR Manager' },
];

export const MOCK_LEAVE_REQUESTS: LeaveRequest[] = [
  { id: 'lr-1', userId: 'user-1', type: LeaveType.ANNUAL, startDate: '2024-08-15', endDate: '2024-08-16', reason: 'Family vacation', status: LeaveStatus.APPROVED },
  { id: 'lr-2', userId: 'user-2', type: LeaveType.SICK, startDate: '2024-07-22', endDate: '2024-07-22', reason: 'Flu', status: LeaveStatus.APPROVED },
  { id: 'lr-3', userId: 'user-1', type: LeaveType.CASUAL, startDate: '2024-09-05', endDate: '2024-09-05', reason: 'Personal appointment', status: LeaveStatus.PENDING },
  { id: 'lr-4', userId: 'user-2', type: LeaveType.ANNUAL, startDate: '2024-10-10', endDate: '2024-10-15', reason: 'Trip to mountains', status: LeaveStatus.PENDING },
];

export const MOCK_ATTENDANCE: AttendanceRecord[] = [
  { id: 'att-1', userId: 'user-1', date: '2024-07-20', checkIn: '09:05:12', checkOut: '17:35:45' },
  { id: 'att-2', userId: 'user-2', date: '2024-07-20', checkIn: '09:15:30', checkOut: '18:00:10' },
  { id: 'att-3', userId: 'user-1', date: '2024-07-21', checkIn: '08:58:00', checkOut: '17:30:00' },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
    {id: 'notif-1', message: 'Your leave request for Aug 15 has been approved.', read: false, timestamp: new Date().toISOString()},
    {id: 'notif-2', message: 'Welcome to the new HR Portal!', read: true, timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()},
];

export const LEAVE_POLICIES: { [key in Role]: LeaveBalance } = {
    [Role.EMPLOYEE]: {
        [LeaveType.ANNUAL]: 15,
        [LeaveType.SICK]: 10,
        [LeaveType.CASUAL]: 5,
    },
    [Role.HR_ADMIN]: {
        [LeaveType.ANNUAL]: 20,
        [LeaveType.SICK]: 10,
        [LeaveType.CASUAL]: 7,
    }
}
