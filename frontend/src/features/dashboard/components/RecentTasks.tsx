import React, { useState, useEffect } from 'react';
import DashboardCard from './DashboardCard';
import { Task, fetchUserTasks } from '../api/taskApi';
import { useAuthCtx } from '../../auth/AuthProvider';

export default function RecentTasks() {
  const { user } = useAuthCtx();
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRecentTasks = async () => {
    if (!user?.username) return;
    
    try {
      setLoading(true);
      const allTasks = await fetchUserTasks(user.username);
      // Get the 3 most recent tasks (assuming tasks are ordered by creation date)
      const recent = allTasks.slice(0, 3);
      setRecentTasks(recent);
    } catch (error) {
      console.error('Failed to load recent tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecentTasks();
  }, [user]);

  // Listen for task status changes
  useEffect(() => {
    const handleTaskStatusChange = () => {
      loadRecentTasks();
    };

    window.addEventListener('taskStatusChanged', handleTaskStatusChange);
    
    return () => {
      window.removeEventListener('taskStatusChanged', handleTaskStatusChange);
    };
  }, [user]);

  // Get status chip color
  const getStatusChipColor = (status: string) => {
    switch (status) {
      case 'Done':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'To Do':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'In Progress':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Blocked':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <DashboardCard title="Recent Tasks">
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        </div>
      </DashboardCard>
    );
  }

  return (
    <DashboardCard title="Recent Tasks">
      <div className="space-y-3">
        {recentTasks.length > 0 ? (
          recentTasks.map((task, index) => (
            <div key={`${task.id}-${index}`} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 00-2 2v2h2V5z" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <p className="text-sm font-medium text-gray-900">{task.task_name}</p>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusChipColor(task.task_status)}`}>
                    {task.task_status}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  {task.club_name} / {task.task_project_name || task.task_project}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-4 text-gray-500">
            <p className="text-sm">No recent tasks</p>
          </div>
        )}
      </div>
    </DashboardCard>
  );
}
