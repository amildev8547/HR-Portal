
import React, { useMemo } from 'react';
import { useHRPortal } from '../../hooks/useHRPortal';
import { LeaveStatus, LeaveType } from '../../types';

const DashboardCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
    <div className="flex items-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
        <div className={`p-3 mr-4 text-white rounded-full ${color}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase">{title}</p>
            <p className="text-2xl font-semibold text-gray-700 dark:text-gray-200">{value}</p>
        </div>
    </div>
);

const AttendanceTracker: React.FC = () => {
    const { checkIn, checkOut, getAttendanceForUser, currentUser } = useHRPortal();
    const today = new Date().toISOString().split('T')[0];
    const todayRecord = getAttendanceForUser(currentUser.id).find(r => r.date === today);

    const checkedIn = todayRecord && !todayRecord.checkOut;
    const checkedOut = todayRecord && todayRecord.checkOut;

    return (
        <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-4">Today's Attendance</h3>
            <div className="flex flex-col sm:flex-row gap-4">
                <button 
                    onClick={checkIn}
                    disabled={!!todayRecord}
                    className="flex-1 px-6 py-3 font-semibold text-white bg-green-500 rounded-md disabled:bg-gray-400 disabled:cursor-not-allowed hover:bg-green-600 transition"
                >
                    Check In
                </button>
                <button 
                    onClick={checkOut}
                    disabled={!checkedIn}
                    className="flex-1 px-6 py-3 font-semibold text-white bg-red-500 rounded-md disabled:bg-gray-400 disabled:cursor-not-allowed hover:bg-red-600 transition"
                >
                    Check Out
                </button>
            </div>
            {todayRecord && (
                <div className="mt-4 text-center text-gray-600 dark:text-gray-400">
                    <p>Checked In: {todayRecord.checkIn}</p>
                    {todayRecord.checkOut && <p>Checked Out: {todayRecord.checkOut}</p>}
                </div>
            )}
        </div>
    );
};


const EmployeeDashboard: React.FC = () => {
    const { leaveBalance, getLeaveRequestsForUser, currentUser } = useHRPortal();
    
    const upcomingLeaves = useMemo(() => {
        return getLeaveRequestsForUser(currentUser.id)
            .filter(lr => lr.status === LeaveStatus.APPROVED && new Date(lr.startDate) >= new Date())
            .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
            .slice(0, 3);
    }, [getLeaveRequestsForUser, currentUser.id]);

    const ICONS = {
        [LeaveType.ANNUAL]: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>,
        [LeaveType.SICK]: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>,
        [LeaveType.CASUAL]: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>,
    };

    const COLORS = {
        [LeaveType.ANNUAL]: 'bg-blue-500',
        [LeaveType.SICK]: 'bg-red-500',
        [LeaveType.CASUAL]: 'bg-yellow-500',
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Leave Balances */}
            {Object.entries(leaveBalance).map(([type, value]) => (
                <DashboardCard 
                    key={type}
                    title={`${type} Leave Balance`}
                    value={`${value} days`}
                    icon={ICONS[type as LeaveType]}
                    color={COLORS[type as LeaveType]}
                />
            ))}
            
            {/* Attendance Tracker */}
            <div className="md:col-span-2 lg:col-span-1">
                <AttendanceTracker />
            </div>

            {/* Upcoming Leaves */}
            <div className="md:col-span-2 p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold mb-4">Upcoming Leaves</h3>
                {upcomingLeaves.length > 0 ? (
                    <ul className="space-y-3">
                        {upcomingLeaves.map(leave => (
                            <li key={leave.id} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md">
                                <p className="font-semibold">{leave.type} Leave</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {leave.startDate} to {leave.endDate}
                                </p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-gray-500 dark:text-gray-400">No upcoming approved leaves.</p>
                )}
            </div>
        </div>
    );
};

export default EmployeeDashboard;
