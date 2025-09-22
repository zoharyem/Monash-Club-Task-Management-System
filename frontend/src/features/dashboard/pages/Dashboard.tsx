import React from 'react';
import { RecentTasks, Alerts, MyTasks, MyCalendar } from '../components';
import { useLogout } from '../../auth/hooks/useLogout';
import { useAuthCtx } from '../../auth/AuthProvider';

import React from 'react';
import { RecentTasks, Alerts, MyTasks, MyCalendar } from '../components';
import { useLogout } from '../../auth/hooks/useLogout';
import { useAuthCtx } from '../../auth/AuthProvider';

export default function Dashboard() {
  const { mutate: logout, loading } = useLogout();
  const { user } = useAuthCtx();

  const { mutate: logout, loading } = useLogout();
  const { user } = useAuthCtx();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header with Logout */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Hello {user?.name || 'User'}
          </h1>
          <button
            onClick={() => logout()}
            disabled={loading}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Logging out...' : 'Logout'}
          </button>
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
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header with Logout */}
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900">
                Hello {user?.name || 'User'}
              </h1>
              <button
                onClick={() => logout()}
                disabled={loading}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                {loading ? 'Logging out...' : 'Logout'}
              </button>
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
        );
        );
}
