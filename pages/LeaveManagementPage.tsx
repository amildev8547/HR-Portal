import React, { useState, useMemo } from 'react';
import { useHRPortal } from '../hooks/useHRPortal';
import { Role, LeaveRequest, LeaveStatus } from '../types';
import Modal from '../components/common/Modal';
import LeaveRequestForm from '../components/forms/LeaveRequestForm';

const LeaveStatusBadge: React.FC<{ status: LeaveStatus }> = ({ status }) => {
    const colorClasses = {
        [LeaveStatus.PENDING]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
        [LeaveStatus.APPROVED]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
        [LeaveStatus.REJECTED]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    };
    return (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClasses[status]}`}>
            {status}
        </span>
    );
};

const LeaveManagementPage: React.FC = () => {
    const { currentUser, leaveRequests, approveLeave, rejectLeave, getUserById, getLeaveBalanceForUser } = useHRPortal();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filterStatus, setFilterStatus] = useState<LeaveStatus | 'ALL'>('ALL');

    const isHR = currentUser.role === Role.HR_ADMIN;

    const requestsToShow = useMemo(() => {
        let requests = isHR ? leaveRequests : leaveRequests.filter(lr => lr.userId === currentUser.id);
        if (filterStatus !== 'ALL') {
            requests = requests.filter(lr => lr.status === filterStatus);
        }
        return requests.sort((a,b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
    }, [leaveRequests, isHR, currentUser.id, filterStatus]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Leave Management</h1>
                {!isHR && (
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="mt-4 sm:mt-0 px-4 py-2 font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition"
                    >
                        Apply for Leave
                    </button>
                )}
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                <div className="flex justify-end mb-4">
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value as LeaveStatus | 'ALL')}
                        className="block pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md dark:bg-gray-700 dark:border-gray-600"
                    >
                        <option value="ALL">All Statuses</option>
                        <option value={LeaveStatus.PENDING}>Pending</option>
                        <option value={LeaveStatus.APPROVED}>Approved</option>
                        <option value={LeaveStatus.REJECTED}>Rejected</option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                {isHR && <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Employee</th>}
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Leave Type</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Dates</th>
                                {isHR && <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Remaining Balance</th>}
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                                {isHR && <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {requestsToShow.map(req => {
                                const user = isHR ? getUserById(req.userId) : currentUser;
                                const balance = isHR ? getLeaveBalanceForUser(req.userId) : null;
                                const remainingBalance = balance ? balance[req.type] : null;

                                return (
                                <tr key={req.id}>
                                    {isHR && <td className="px-6 py-4 whitespace-nowrap">{user?.name}</td>}
                                    <td className="px-6 py-4 whitespace-nowrap">{req.type}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{req.startDate} to {req.endDate}</td>
                                    {isHR && (
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {remainingBalance !== null ? `${remainingBalance} days` : 'N/A'}
                                        </td>
                                    )}
                                    <td className="px-6 py-4 whitespace-nowrap"><LeaveStatusBadge status={req.status} /></td>
                                    {isHR && (
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            {req.status === LeaveStatus.PENDING && (
                                                <div className="flex justify-end space-x-2">
                                                    <button onClick={() => approveLeave(req.id)} className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-200">Approve</button>
                                                    <button onClick={() => rejectLeave(req.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-200">Reject</button>
                                                </div>
                                            )}
                                        </td>
                                    )}
                                </tr>
                                )
                            })}
                        </tbody>
                    </table>
                    {requestsToShow.length === 0 && <p className="text-center py-4 text-gray-500">No leave requests found.</p>}
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Apply for Leave">
                <LeaveRequestForm onSuccess={() => setIsModalOpen(false)} />
            </Modal>
        </div>
    );
};

export default LeaveManagementPage;
