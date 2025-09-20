import React, { useState, useEffect } from 'react';
import DashboardCard from './DashboardCard';
import { Task, fetchUserTasks } from '../api/taskApi';
import { useAuthCtx } from '../../auth/AuthProvider';

export default function Alerts() {
  const { user } = useAuthCtx();
  const [alerts, setAlerts] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAlerts = async () => {
    if (!user?.username) return;
    
    try {
      setLoading(true);
      const allTasks = await fetchUserTasks(user.username);
      
      // Find overdue tasks and tasks due today
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      
      const overdueTasks = allTasks.filter(task => {
        if (!task.task_due_date || task.task_status === 'Done') return false;
        const dueDate = new Date(task.task_due_date);
        return dueDate < today;
      });
      
      const dueTodayTasks = allTasks.filter(task => {
        if (!task.task_due_date || task.task_status === 'Done') return false;
        const dueDate = new Date(task.task_due_date);
        const dueDateStr = dueDate.toISOString().split('T')[0];
        return dueDateStr === todayStr;
      });
      
      // Combine alerts (overdue first, then due today) and remove duplicates
      const allAlerts = [...overdueTasks, ...dueTodayTasks];
      const uniqueAlerts = allAlerts.filter((task, index, self) => 
        index === self.findIndex(t => t.id === task.id)
      );
      setAlerts(uniqueAlerts.slice(0, 3)); // Show max 3 alerts
    } catch (error) {
      console.error('Failed to load alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, [user]);

  // Listen for task status changes
  useEffect(() => {
    const handleTaskStatusChange = () => {
      loadAlerts();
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
      <DashboardCard title="Alerts">
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-yellow-600"></div>
        </div>
      </DashboardCard>
    );
  }

  return (
    <DashboardCard title="Alerts">
      <div className="space-y-3">
        {alerts.length > 0 ? (
          alerts.map((task, index) => {
            const isOverdue = task.task_due_date && new Date(task.task_due_date) < new Date();
            const isDueToday = task.task_due_date && new Date(task.task_due_date).toISOString().split('T')[0] === new Date().toISOString().split('T')[0];
            
            return (
              <div 
                key={`${task.id}-${index}`}
                className={`flex items-center space-x-3 p-3 rounded-lg ${
                  isOverdue ? 'bg-red-50' : 'bg-yellow-50'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  isOverdue ? 'bg-red-100' : 'bg-yellow-100'
                }`}>
                  <svg className={`w-4 h-4 ${
                    isOverdue ? 'text-red-600' : 'text-yellow-600'
                  }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <p className="text-sm font-medium text-gray-900">
                      {isOverdue ? 'Overdue Task' : isDueToday ? 'Task Due Today' : 'Task Alert'}
                    </p>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusChipColor(task.task_status)}`}>
                      {task.task_status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{task.task_name}</p>
                  <p className="text-xs text-gray-500">
                    {task.club_name} / {task.task_project_name || task.task_project}
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-4 text-gray-500">
            <p className="text-sm">No alerts</p>
          </div>
        )}
      </div>
    </DashboardCard>
  );
}
