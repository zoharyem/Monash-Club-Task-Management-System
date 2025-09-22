import React, { useState, useEffect } from 'react';
import DashboardCard from './DashboardCard';
import { Task } from '../api/taskApi';
import { getRecentTasks, RecentTaskAction } from '../../../shared/lib/recentTasks';
import { useTaskContext } from '../context/TaskContext';

export default function RecentTasks() {
  const { tasks, loading } = useTaskContext();
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [recentActions, setRecentActions] = useState<RecentTaskAction[]>([]);

  const loadRecentTasks = () => {
    // Get recent actions from localStorage
    const recentActions = getRecentTasks();
    setRecentActions(recentActions);

    // Map recent actions to actual tasks
    const recentTaskIds = recentActions.map(action => action.taskId);
    const recentTasks = tasks.filter(task => recentTaskIds.includes(task.id));

    // Sort by the order in recent actions
    const sortedRecentTasks = recentTaskIds
      .map(id => recentTasks.find(task => task.id === id))
      .filter(Boolean) as Task[];

    setRecentTasks(sortedRecentTasks.slice(0, 3));
  };

  useEffect(() => {
    loadRecentTasks();
  }, [tasks]);

  // Listen for recent tasks updates
  useEffect(() => {
    const handleRecentTasksUpdate = () => {
      loadRecentTasks();
    };

    window.addEventListener('recentTasksUpdated', handleRecentTasksUpdate);

    return () => {
      window.removeEventListener('recentTasksUpdated', handleRecentTasksUpdate);
    };
  }, []);

  // Get status chip color
  const getStatusChipColor = (status: string) => {
    switch (status) {
      case 'done':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'todo':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'blocked':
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

  const getActionIcon = (action: RecentTaskAction['action']) => {
    switch (action) {
      case 'viewed':
        return (
          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        );
      case 'created':
        return (
          <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        );
      case 'updated':
        return (
          <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        );
      case 'completed':
        return (
          <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 00-2 2v2h2V5z" />
          </svg>
        );
    }
  };

  const getActionColor = (action: RecentTaskAction['action']) => {
    switch (action) {
      case 'viewed': return 'bg-blue-100';
      case 'created': return 'bg-green-100';
      case 'updated': return 'bg-yellow-100';
      case 'completed': return 'bg-purple-100';
      default: return 'bg-gray-100';
    }
  };

  const getActionText = (action: RecentTaskAction['action']) => {
    switch (action) {
      case 'viewed': return 'Viewed';
      case 'created': return 'Created';
      case 'updated': return 'Updated';
      case 'completed': return 'Completed';
      default: return 'Modified';
    }
  };

  return (
    <DashboardCard title="Recent Tasks">
      <div className="space-y-3">
        {recentTasks.length > 0 ? (
          recentTasks.map((task, index) => {
            const action = recentActions.find(a => a.taskId === task.id);
            return (
              <div key={`${task.id}-${index}`} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className={`w-8 h-8 ${getActionColor(action?.action || 'viewed')} rounded-lg flex items-center justify-center`}>
                  {getActionIcon(action?.action || 'viewed')}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <p className="text-sm font-medium text-gray-900">{task.task_name}</p>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusChipColor(task.task_status)}`}>
                      {task.task_status}
                    </span>
                    {action && (
                      <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-200 rounded-full">
                        {getActionText(action.action)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    {task.club_name} / {task.task_project_name || task.task_project}
                  </p>
                  {action && (
                    <p className="text-xs text-gray-400">
                      {new Date(action.timestamp).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-4 text-gray-500">
            <p className="text-sm">No recent tasks</p>
            <p className="text-xs mt-1">Tasks you view, create, or update will appear here</p>
          </div>
        )}
      </div>
    </DashboardCard>
  );
}
