
import React, { useState, useMemo } from 'react';
import { User, Role, Page } from './types';
import { MOCK_USERS } from './constants';
import Layout from './components/layout/Layout';
import DashboardPage from './pages/DashboardPage';
import AttendancePage from './pages/AttendancePage';
import LeaveManagementPage from './pages/LeaveManagementPage';
import ReportsPage from './pages/ReportsPage';
import { HRPortalProvider } from './hooks/useHRPortal';

const LoginScreen: React.FC<{ onLogin: (user: User) => void }> = ({ onLogin }) => (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
        <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md dark:bg-gray-800">
            <div className="text-center">
                <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">HR Portal Login</h2>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Select a user to log in</p>
            </div>
            <div className="space-y-4">
                {MOCK_USERS.map((user) => (
                    <button
                        key={user.id}
                        onClick={() => onLogin(user)}
                        className="w-full px-4 py-3 text-lg font-semibold text-white transition-transform transform bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 hover:scale-105"
                    >
                        Login as {user.name} ({user.role})
                    </button>
                ))}
            </div>
        </div>
    </div>
);


const App: React.FC = () => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [currentPage, setCurrentPage] = useState<Page>('dashboard');

    const handleLogin = (user: User) => {
        setCurrentUser(user);
        setCurrentPage('dashboard');
    };

    const handleLogout = () => {
        setCurrentUser(null);
    };

    const renderContent = () => {
        if (!currentUser) return null;
        switch (currentPage) {
            case 'dashboard':
                return <DashboardPage />;
            case 'attendance':
                return <AttendancePage />;
            case 'leave':
                return <LeaveManagementPage />;
            case 'reports':
                return <ReportsPage />;
            default:
                return <DashboardPage />;
        }
    };
    
    if (!currentUser) {
        return <LoginScreen onLogin={handleLogin} />;
    }

    return (
        <HRPortalProvider currentUser={currentUser}>
            <Layout
                currentUser={currentUser}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                onLogout={handleLogout}
            >
                {renderContent()}
            </Layout>
        </HRPortalProvider>
    );
};

export default App;
