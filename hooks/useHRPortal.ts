import React, { createContext, useContext, useState, useMemo, useCallback, useEffect } from 'react';
import { User, AttendanceRecord, LeaveRequest, LeaveBalance, LeaveType, LeaveStatus, Notification, Role } from '../types';
import { MOCK_ATTENDANCE, MOCK_LEAVE_REQUESTS, MOCK_NOTIFICATIONS, MOCK_USERS, LEAVE_POLICIES } from '../constants';

interface HRPortalContextType {
    currentUser: User;
    allUsers: User[];
    attendanceRecords: AttendanceRecord[];
    leaveRequests: LeaveRequest[];
    notifications: Notification[];
    leaveBalance: LeaveBalance;
    getAttendanceForUser: (userId: string) => AttendanceRecord[];
    getLeaveRequestsForUser: (userId: string) => LeaveRequest[];
    getLeaveBalanceForUser: (userId: string) => LeaveBalance;
    checkIn: () => void;
    checkOut: () => void;
    applyForLeave: (leaveRequest: Omit<LeaveRequest, 'id' | 'userId' | 'status'>) => void;
    approveLeave: (leaveRequestId: string) => void;
    rejectLeave: (leaveRequestId: string) => void;
    markNotificationAsRead: (notificationId: string) => void;
    getUserById: (userId: string) => User | undefined;
}

const HRPortalContext = createContext<HRPortalContextType | undefined>(undefined);

export const HRPortalProvider: React.FC<{ children: React.ReactNode, currentUser: User }> = ({ children, currentUser }) => {
    const [allUsers, setAllUsers] = useState<User[]>(MOCK_USERS);
    const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(MOCK_ATTENDANCE);
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(MOCK_LEAVE_REQUESTS);
    const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);

    const getUserById = useCallback((userId: string) => allUsers.find(u => u.id === userId), [allUsers]);

    const getAttendanceForUser = useCallback((userId: string) => {
        return attendanceRecords.filter(ar => ar.userId === userId);
    }, [attendanceRecords]);

    const getLeaveRequestsForUser = useCallback((userId: string) => {
        return leaveRequests.filter(lr => lr.userId === userId);
    }, [leaveRequests]);

    const getLeaveBalanceForUser = useCallback((userId: string): LeaveBalance => {
        const user = getUserById(userId);
        // FIX: Removed LeaveType.UNPAID to match the LeaveBalance return type.
        const zeroBalance: LeaveBalance = { [LeaveType.ANNUAL]: 0, [LeaveType.SICK]: 0, [LeaveType.CASUAL]: 0 };

        if (!user) {
            return zeroBalance;
        }

        const userRequests = getLeaveRequestsForUser(userId).filter(lr => lr.status === LeaveStatus.APPROVED);
        const policy = LEAVE_POLICIES[user.role] || LEAVE_POLICIES[Role.EMPLOYEE];
        
        const balance = { ...policy };

        userRequests.forEach(req => {
            const start = new Date(req.startDate);
            const end = new Date(req.endDate);
            const diffTime = Math.abs(end.getTime() - start.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
            if (balance[req.type] !== undefined) {
                balance[req.type] -= diffDays;
            }
        });

        return balance;
    }, [getLeaveRequestsForUser, getUserById]);

    const leaveBalance = useMemo(() => {
        return getLeaveBalanceForUser(currentUser.id);
    }, [currentUser.id, getLeaveBalanceForUser]);
    
    const checkIn = useCallback(() => {
        const today = new Date().toISOString().split('T')[0];
        const existingRecord = getAttendanceForUser(currentUser.id).find(r => r.date === today);
        if (existingRecord) {
            alert("You have already checked in today.");
            return;
        }
        const newRecord: AttendanceRecord = {
            id: `att-${Date.now()}`,
            userId: currentUser.id,
            date: today,
            checkIn: new Date().toLocaleTimeString('en-GB'),
            checkOut: null
        };
        setAttendanceRecords(prev => [...prev, newRecord]);
        
    }, [currentUser, getAttendanceForUser]);

    const checkOut = useCallback(() => {
        const today = new Date().toISOString().split('T')[0];
        const record = getAttendanceForUser(currentUser.id).find(r => r.date === today && r.checkOut === null);
         if (!record) {
            alert("You need to check in first or you have already checked out.");
            return;
        }
        setAttendanceRecords(prev => prev.map(r => r.id === record.id ? { ...r, checkOut: new Date().toLocaleTimeString('en-GB') } : r));
    }, [currentUser, getAttendanceForUser]);

    const applyForLeave = useCallback((leaveData: Omit<LeaveRequest, 'id' | 'userId' | 'status'>) => {
        const newLeaveRequest: LeaveRequest = {
            ...leaveData,
            id: `lr-${Date.now()}`,
            userId: currentUser.id,
            status: LeaveStatus.PENDING
        };
        setLeaveRequests(prev => [...prev, newLeaveRequest]);
    }, [currentUser]);

    const changeLeaveStatus = useCallback((leaveRequestId: string, status: LeaveStatus, message: string) => {
        const request = leaveRequests.find(lr => lr.id === leaveRequestId);
        if(!request) return;

        const user = getUserById(request.userId);
        if (!user) return;
        
        setLeaveRequests(prev => prev.map(lr => lr.id === leaveRequestId ? { ...lr, status } : lr));
        
        const notification: Notification = {
            id: `notif-${Date.now()}`,
            message: `Leave request for ${user.name} (${request.startDate} to ${request.endDate}) has been ${message}.`,
            read: false,
            timestamp: new Date().toISOString()
        };
        // This is a simplified notification system. In a real app, you'd target the specific user and HR.
        setNotifications(prev => [notification, ...prev]);
    }, [leaveRequests, getUserById]);

    const approveLeave = useCallback((leaveRequestId: string) => {
        changeLeaveStatus(leaveRequestId, LeaveStatus.APPROVED, 'approved');
    }, [changeLeaveStatus]);

    const rejectLeave = useCallback((leaveRequestId: string) => {
        changeLeaveStatus(leaveRequestId, LeaveStatus.REJECTED, 'rejected');
    }, [changeLeaveStatus]);

    const markNotificationAsRead = useCallback((notificationId: string) => {
        setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, read: true } : n));
    }, []);

    const value = {
        currentUser,
        allUsers,
        attendanceRecords,
        leaveRequests,
        notifications,
        leaveBalance,
        getAttendanceForUser,
        getLeaveRequestsForUser,
        getLeaveBalanceForUser,
        checkIn,
        checkOut,
        applyForLeave,
        approveLeave,
        rejectLeave,
        markNotificationAsRead,
        getUserById,
    };

    // FIX: Replaced JSX with React.createElement to fix parsing errors in a .ts file.
    // The errors indicate that JSX syntax is not being processed correctly.
    return React.createElement(HRPortalContext.Provider, { value: value }, children);
};

export const useHRPortal = (): HRPortalContextType => {
    const context = useContext(HRPortalContext);
    if (context === undefined) {
        throw new Error('useHRPortal must be used within a HRPortalProvider');
    }
    return context;
};