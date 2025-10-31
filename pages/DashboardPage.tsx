
import React from 'react';
import { useHRPortal } from '../hooks/useHRPortal';
import { Role } from '../types';
import EmployeeDashboard from './dashboards/EmployeeDashboard';
import HRAdminDashboard from './dashboards/HRAdminDashboard';

const DashboardPage: React.FC = () => {
    const { currentUser } = useHRPortal();
    
    const greeting = `Welcome back, ${currentUser.name}!`;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{greeting}</h1>
            
            {currentUser.role === Role.EMPLOYEE ? (
                <EmployeeDashboard />
            ) : (
                <HRAdminDashboard />
            )}
        </div>
    );
};

export default DashboardPage;
