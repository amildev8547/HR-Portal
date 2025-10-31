
import React, { useState, useRef, useEffect } from 'react';
import { useHRPortal } from '../../hooks/useHRPortal';

const NotificationBell: React.FC = () => {
    const { notifications, markNotificationAsRead } = useHRPortal();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const unreadCount = notifications.filter(n => !n.read).length;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleToggle = () => {
        setIsOpen(!isOpen);
        if (!isOpen) {
            // Mark all as read when opening, could be changed to on-click
            notifications.filter(n => !n.read).forEach(n => markNotificationAsRead(n.id));
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button onClick={handleToggle} className="relative text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 focus:outline-none">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                        {unreadCount}
                    </span>
                )}
            </button>
            {isOpen && (
                <div className="absolute right-0 w-64 sm:w-80 mt-2 origin-top-right bg-white dark:bg-gray-800 rounded-md shadow-lg overflow-hidden z-20">
                    <div className="py-2">
                        <div className="px-4 py-2 font-semibold text-gray-700 dark:text-gray-200">Notifications</div>
                        <div className="divide-y divide-gray-200 dark:divide-gray-700 max-h-80 overflow-y-auto">
                            {notifications.length > 0 ? notifications.map(n => (
                                <a key={n.id} href="#" className="flex items-start px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-700">
                                    <div className={`w-2 h-2 rounded-full mr-3 mt-1 ${!n.read ? 'bg-indigo-500' : 'bg-transparent'}`}></div>
                                    <div className="text-sm">
                                        <p className="text-gray-600 dark:text-gray-400">{n.message}</p>
                                        <p className="text-xs text-gray-500">{new Date(n.timestamp).toLocaleString()}</p>
                                    </div>
                                </a>
                            )) : (
                                <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">No new notifications</div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
