
import React, { useState, useMemo } from 'react';
import { useHRPortal } from '../hooks/useHRPortal';
import { Role } from '../types';
import Calendar from '../components/common/Calendar';

const AttendancePage: React.FC = () => {
    const { currentUser, allUsers, getAttendanceForUser, getLeaveRequestsForUser, leaveRequests } = useHRPortal();
    const [selectedUserId, setSelectedUserId] = useState<string>(currentUser.id);

    const isHR = currentUser.role === Role.HR_ADMIN;
    
    const usersForFilter = useMemo(() => {
        return allUsers.filter(u => u.role === Role.EMPLOYEE);
    }, [allUsers]);

    const attendanceToShow = useMemo(() => {
        if (isHR) {
            return getAttendanceForUser(selectedUserId);
        }
        return getAttendanceForUser(currentUser.id);
    }, [isHR, selectedUserId, currentUser.id, getAttendanceForUser]);

    const leavesToShow = useMemo(() => {
        if (isHR) {
            return getLeaveRequestsForUser(selectedUserId);
        }
        return getLeaveRequestsForUser(currentUser.id);
    }, [isHR, selectedUserId, currentUser.id, getLeaveRequestsForUser]);


    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Attendance</h1>
                {isHR && (
                    <div className="mt-4 sm:mt-0">
                        <label htmlFor="employee-select" className="sr-only">Select Employee</label>
                        <select
                            id="employee-select"
                            value={selectedUserId}
                            onChange={(e) => setSelectedUserId(e.target.value)}
                            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400"
                        >
                            {usersForFilter.map(user => (
                                <option key={user.id} value={user.id}>{user.name}</option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            <Calendar attendance={attendanceToShow} leaves={leavesToShow} />

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4">Attendance Log</h2>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Check In</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Check Out</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Work Hours</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {attendanceToShow.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(record => {
                                let workHours = 'N/A';
                                if (record.checkIn && record.checkOut) {
                                    const checkInTime = new Date(`${record.date}T${record.checkIn}`);
                                    const checkOutTime = new Date(`${record.date}T${record.checkOut}`);
                                    const diff = checkOutTime.getTime() - checkInTime.getTime();
                                    const hours = Math.floor(diff / 3600000);
                                    const minutes = Math.floor((diff % 3600000) / 60000);
                                    workHours = `${hours}h ${minutes}m`;
                                }
                                return (
                                    <tr key={record.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">{record.date}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{record.checkIn}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{record.checkOut ?? 'N/A'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{workHours}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                     {attendanceToShow.length === 0 && <p className="text-center py-4 text-gray-500">No records found.</p>}
                </div>
            </div>
        </div>
    );
};

export default AttendancePage;
