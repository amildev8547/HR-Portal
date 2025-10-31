
import React, { useState, useRef, useEffect } from 'react';
import { User } from '../../types';
import NotificationBell from '../common/NotificationBell';

interface TopbarProps {
  onToggleSidebar: () => void;
  currentUser: User;
  onLogout: () => void;
}

const Topbar: React.FC<TopbarProps> = ({ onToggleSidebar, currentUser, onLogout }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="relative z-10 flex items-center justify-between flex-shrink-0 px-4 py-3 bg-white shadow-md dark:bg-gray-800 dark:border-b dark:border-gray-700">
      <button onClick={onToggleSidebar} className="text-gray-500 dark:text-gray-400 focus:outline-none lg:hidden">
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 6H20M4 12H20M4 18H11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="flex-1"></div>
      <div className="flex items-center space-x-4">
        <NotificationBell />

        <div className="relative" ref={dropdownRef}>
          <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center space-x-2 focus:outline-none">
            <img className="object-cover w-10 h-10 rounded-full" src={currentUser.avatar} alt={currentUser.name} />
            <div className='text-left hidden sm:block'>
                <p className="font-semibold text-gray-800 dark:text-white text-sm">{currentUser.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{currentUser.role}</p>
            </div>
          </button>
          {dropdownOpen && (
            <div className="absolute right-0 w-48 mt-2 py-2 bg-white rounded-md shadow-xl dark:bg-gray-800">
              <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700">Profile</a>
              <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700">Settings</a>
              <button onClick={onLogout} className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700">
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
