
import React, { useState } from 'react';
import { LeaveRequest, AttendanceRecord, LeaveStatus } from '../../types';

interface CalendarProps {
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
}

const Calendar: React.FC<CalendarProps> = ({ attendance, leaves }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startDayOfWeek = startOfMonth.getDay(); // 0 for Sunday, 1 for Monday...
  const daysInMonth = endOfMonth.getDate();

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: startDayOfWeek });

  const changeMonth = (offset: number) => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
  };

  const getEventForDay = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    const leave = leaves.find(l => {
        const startDate = new Date(l.startDate);
        startDate.setUTCHours(0,0,0,0);
        const endDate = new Date(l.endDate);
        endDate.setUTCHours(0,0,0,0);
        const checkDate = new Date(dateStr);
        checkDate.setUTCHours(0,0,0,0);
        return checkDate >= startDate && checkDate <= endDate;
    });
    if (leave) return { type: 'leave', status: leave.status };

    const att = attendance.find(a => a.date === dateStr);
    if (att) return { type: 'present' };

    return null;
  };
  
  const getEventColor = (event: {type: string; status?: LeaveStatus} | null) => {
      if(!event) return 'bg-gray-100 dark:bg-gray-700/50';
      if(event.type === 'present') return 'bg-green-100 dark:bg-green-900/50';
      if(event.type === 'leave') {
          switch(event.status) {
              case LeaveStatus.APPROVED: return 'bg-blue-100 dark:bg-blue-900/50';
              case LeaveStatus.PENDING: return 'bg-yellow-100 dark:bg-yellow-900/50';
              case LeaveStatus.REJECTED: return 'bg-red-100 dark:bg-red-900/50';
              default: return 'bg-gray-100 dark:bg-gray-700/50';
          }
      }
      return 'bg-gray-100 dark:bg-gray-700/50';
  }

  const getEventLabel = (event: {type: string; status?: LeaveStatus} | null) => {
      if(!event) return null;
      if(event.type === 'present') return 'Present';
      if(event.type === 'leave') return `${event.status} Leave`;
      return null;
  }

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => changeMonth(-1)} className="px-3 py-1 rounded bg-indigo-500 text-white hover:bg-indigo-600">&lt;</button>
        <h2 className="text-xl font-semibold">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
        <button onClick={() => changeMonth(1)} className="px-3 py-1 rounded bg-indigo-500 text-white hover:bg-indigo-600">&gt;</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center font-semibold text-gray-600 dark:text-gray-400 mb-2">
        {weekDays.map(day => <div key={day}>{day}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {emptyDays.map((_, i) => <div key={`empty-${i}`} className="border rounded-md dark:border-gray-700 h-24"></div>)}
        {days.map(day => {
          const event = getEventForDay(day);
          const eventColor = getEventColor(event);
          const eventLabel = getEventLabel(event);
          const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString();
          return (
            <div key={day} className={`border rounded-md p-2 h-24 flex flex-col ${eventColor} ${isToday ? 'ring-2 ring-indigo-500' : 'dark:border-gray-700'}`}>
              <div className={`font-bold ${isToday ? 'text-indigo-600 dark:text-indigo-400' : ''}`}>{day}</div>
              {eventLabel && <div className="text-xs mt-1 p-1 rounded-md bg-white/50 dark:bg-black/20 truncate">{eventLabel}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Calendar;
