import React from 'react';
import { RecentTasks, Alerts, MyTasks, MyCalendar } from '../components';
import { useAuthCtx } from '../../auth/AuthProvider';
import { TaskProvider } from '../context/TaskContext';

export default function Dashboard() {
  const { user } = useAuthCtx();

  return (
    <TaskProvider>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Hello {user?.username || 'User'}
            </h1>
          </div>

          {/* Top Row - Fixed layout */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
            <div className="lg:col-span-2">
              <RecentTasks />
            </div>
            <div className="lg:col-span-2">
              <Alerts />
            </div>
          </div>


          {/* Bottom Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MyTasks />
            <MyCalendar />
          </div>
        </div>
      </div>
    </TaskProvider>
  );
}
