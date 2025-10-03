import React, { useState, useEffect } from 'react';
import DashboardCard from './DashboardCard';
import { Task } from '../api/taskApi';
import { addRecentTask } from '../../../shared/lib/recentTasks';
import { useTaskContext } from '../context/TaskContext';
import { Notification, notificationService, NotificationData } from '../../../shared/lib/notifications';
import { useAuthCtx } from '../../auth/AuthProvider';
import { fetchUserProjects, fetchUserMemberships, Project } from '../api/taskApi';

export default function Alerts() {
  const { user } = useAuthCtx();
  const { tasks, loading } = useTaskContext();
  const [alerts, setAlerts] = useState<Task[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  const loadAlerts = () => {
    // Find overdue tasks (only tasks due yesterday) and tasks due today
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const overdueTasks = tasks.filter(task => {
      if (!task.task_due_date || task.task_status === 'done') return false;
      const dueDate = new Date(task.task_due_date);
      const dueDateStr = dueDate.toISOString().split('T')[0];
      return dueDateStr === yesterdayStr; // Only tasks due yesterday
    });

    const dueTodayTasks = tasks.filter(task => {
      if (!task.task_due_date || task.task_status === 'done') return false;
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
  };

  const loadNotifications = async () => {
    if (!user?.username) return;

    try {
      // Fetch projects data
      const projectsData = await fetchUserProjects(user.username);
      setProjects(projectsData);

      // Fetch memberships data
      const membershipsData = await fetchUserMemberships(user.username);

      // Prepare notification data
      const notificationData: NotificationData = {
        tasks,
        projects: projectsData,
        userMemberships: membershipsData
      };

      // Generate notifications using the frontend service
      const generatedNotifications = notificationService.generateNotifications(notificationData);
      setNotifications(generatedNotifications);
    } catch (err: any) {
      console.error('Failed to load notifications:', err);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, [tasks]);

  useEffect(() => {
    if (!loading && tasks.length > 0) {
      loadNotifications();
    }
  }, [user?.username, tasks, loading]);

  const handleDismissNotification = async (notificationId: string) => {
    if (user?.username) {
      await notificationService.dismissNotification(notificationId, user.username);
      setNotifications(notificationService.getNotifications());
    }
  };

  const handleDismissAllNotifications = () => {
    notificationService.dismissAllNotifications();
    setNotifications([]);
  };

  const handleCreateTestNotifications = () => {
    notificationService.createTestNotifications();
    setNotifications(notificationService.getNotifications());
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'club_new_member':
        return '🎉';
      case 'club_status_changed':
        return '👑';
      case 'project_new_member':
        return '📁';
      case 'project_status_changed':
        return '🎯';
      default:
        return '📢';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'club_new_member':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'club_status_changed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'project_new_member':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'project_status_changed':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    return date.toLocaleDateString();
  };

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
      <DashboardCard title="Alerts">
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-yellow-600"></div>
        </div>
      </DashboardCard>
    );
  }

  return (
    <DashboardCard title="Alerts & Notifications">
      <div className="space-y-4">
        {/* Notifications Section */}
        {notifications.length > 0 && (
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-medium text-gray-700">Notifications</h3>
              <div className="flex space-x-2">
                <button
                  onClick={handleCreateTestNotifications}
                  className="text-xs text-green-600 hover:text-green-800 underline"
                >
                  Test
                </button>
                <button
                  onClick={handleDismissAllNotifications}
                  className="text-xs text-blue-600 hover:text-blue-800 underline"
                >
                  Dismiss All
                </button>
              </div>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-3 rounded-lg border ${getNotificationColor(notification.type)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <span className="text-lg flex-shrink-0">
                        {getNotificationIcon(notification.type)}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm mb-1">
                          {notification.title}
                        </h4>
                        <p className="text-xs text-gray-600 mb-2">
                          {notification.message}
                        </p>
                        <div className="flex items-center space-x-2 text-xs text-gray-500">
                          <span>{formatDate(notification.created_at)}</span>
                          {notification.club_name && (
                            <>
                              <span>•</span>
                              <span>{notification.club_name}</span>
                            </>
                          )}
                          {notification.project_name && (
                            <>
                              <span>•</span>
                              <span>{notification.project_name}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDismissNotification(notification.id)}
                      className="ml-2 text-gray-400 hover:text-gray-600 flex-shrink-0"
                      title="Dismiss notification"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Task Alerts Section */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Task Alerts</h3>
          {alerts.length > 0 ? (
            <div className="space-y-2">
              {alerts.map((task, index) => {
                const isOverdue = task.task_due_date && new Date(task.task_due_date).toISOString().split('T')[0] === new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                const isDueToday = task.task_due_date && new Date(task.task_due_date).toISOString().split('T')[0] === new Date().toISOString().split('T')[0];

                return (
                  <div
                    key={`${task.id}-${index}`}
                    className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer hover:opacity-80 transition-opacity ${isOverdue ? 'bg-red-50' : 'bg-yellow-50'
                      }`}
                    onClick={() => addRecentTask(task, 'viewed')}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isOverdue ? 'bg-red-100' : 'bg-yellow-100'
                      }`}>
                      <svg className={`w-4 h-4 ${isOverdue ? 'text-red-600' : 'text-yellow-600'
                        }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <p className="text-sm font-medium text-gray-900">
                          {isOverdue ? 'Overdue Task (Yesterday)' : isDueToday ? 'Task Due Today' : 'Task Alert'}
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
              })}
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500">
              <p className="text-sm">No task alerts</p>
            </div>
          )}
        </div>
      </div>
    </DashboardCard>
  );
}
