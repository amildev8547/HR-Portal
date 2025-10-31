import React, { useMemo } from 'react';
import { useHRPortal } from '../../hooks/useHRPortal';
import { LeaveRequest, LeaveStatus, Role } from '../../types';

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md flex items-start">
        <div className="bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 p-3 rounded-full mr-4">
            {icon}
        </div>
        <div>
            <p className="text-3xl font-bold">{value}</p>
            <p className="text-gray-500 dark:text-gray-400">{title}</p>
        </div>
    </div>
);

const PendingLeaveRequestItem: React.FC<{ request: LeaveRequest }> = ({ request }) => {
    const { approveLeave, rejectLeave, getUserById, getLeaveBalanceForUser } = useHRPortal();
    const user = getUserById(request.userId);
    const balance = getLeaveBalanceForUser(request.userId);
    const remainingBalance = balance[request.type];

    return (
        <li className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg space-y-3 sm:space-y-0">
            <div className="flex items-center">
                <img src={user?.avatar} alt={user?.name} className="w-10 h-10 rounded-full mr-3" />
                <div>
                    <p className="font-semibold">{user?.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{request.type} Leave: {request.startDate} to {request.endDate}</p>
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                        Remaining {request.type} Balance: {remainingBalance} days
                    </p>
                </div>
            </div>
            <div className="flex space-x-2 self-end sm:self-center">
                <button onClick={() => approveLeave(request.id)} className="px-3 py-1 text-sm font-semibold text-white bg-green-500 rounded hover:bg-green-600">Approve</button>
                <button onClick={() => rejectLeave(request.id)} className="px-3 py-1 text-sm font-semibold text-white bg-red-500 rounded hover:bg-red-600">Reject</button>
            </div>
        </li>
    );
};


const HRAdminDashboard: React.FC = () => {
    const { allUsers, leaveRequests, attendanceRecords } = useHRPortal();
    const pendingLeaves = useMemo(() => leaveRequests.filter(lr => lr.status === LeaveStatus.PENDING), [leaveRequests]);
    const today = new Date().toISOString().split('T')[0];
    const onLeaveToday = useMemo(() => {
        return leaveRequests.filter(lr => {
            const startDate = new Date(lr.startDate);
            const endDate = new Date(lr.endDate);
            const todayDate = new Date(today);
            return lr.status === LeaveStatus.APPROVED && todayDate >= startDate && todayDate <= endDate;
        }).length;
    }, [leaveRequests, today]);
    
    const presentToday = useMemo(() => {
        return attendanceRecords.filter(ar => ar.date === today).length;
    }, [attendanceRecords, today]);


    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Employees" value={allUsers.filter(u => u.role === Role.EMPLOYEE).length} icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.28-1.25-.743-1.67a5 5 0 00-6.514 0C9.28 16.08 9 16.7 9 17.317V20m8-11a3 3 0 11-6 0 3 3 0 016 0zM5 10a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>} />
                <StatCard title="Present Today" value={presentToday} icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>} />
                <StatCard title="On Leave Today" value={onLeaveToday} icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>} />
                <StatCard title="Pending Requests" value={pendingLeaves.length} icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>} />
            </div>

            {/* Pending Leave Requests */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-semibold mb-4">Pending Leave Requests</h3>
                {pendingLeaves.length > 0 ? (
                    <ul className="space-y-4">
                        {pendingLeaves.map(req => <PendingLeaveRequestItem key={req.id} request={req} />)}
                    </ul>
                ) : (
                    <p className="text-gray-500 dark:text-gray-400">No pending leave requests.</p>
                )}
            </div>
        </div>
    );
};

export default HRAdminDashboard;
