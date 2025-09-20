import React, { useState, useEffect } from 'react';
import DashboardCard from './DashboardCard';
import { Task, fetchUserTasks, updateTaskStatus } from '../api/taskApi';
import { useAuthCtx } from '../../auth/AuthProvider';

type TaskTab = 'all' | 'todo' | 'done';

interface TaskCategory {
  name: string;
  count: number;
  tasks: Task[];
}

export default function MyTasks() {
  const { user } = useAuthCtx();
  const [activeTab, setActiveTab] = useState<TaskTab>('all');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['Today', 'Overdue', 'Next', 'Unscheduled']));
  
  const tabs = [
    { id: 'all', label: 'All Tasks' },
    { id: 'todo', label: 'To Do' },
    { id: 'done', label: 'Done' }
  ];

  // Fetch tasks on component mount
  useEffect(() => {
    const loadTasks = async () => {
      if (!user?.username) return;
      
      try {
        setLoading(true);
        const fetchedTasks = await fetchUserTasks(user.username);
        setTasks(fetchedTasks);
      } catch (err: any) {
        setError(err?.response?.data?.detail || 'Failed to load tasks');
      } finally {
        setLoading(false);
      }
    };

    loadTasks();
  }, [user]);

  // Handle task status toggle
  const handleTaskToggle = async (task: Task) => {
    try {
      const newStatus = task.task_status === 'Done' ? 'To Do' : 'Done';
      
      // Optimistically update the UI
      setTasks(prevTasks => 
        prevTasks.map(t => 
          t.id === task.id ? { ...t, task_status: newStatus } : t
        )
      );

      // Update on the backend
      await updateTaskStatus(
        (task.club_name || '').toLowerCase().replace(/\s+/g, '-'), 
        parseInt(task.task_project || '0'), 
        task.id, 
        newStatus
      );

      // Dispatch custom event to notify other components
      window.dispatchEvent(new CustomEvent('taskStatusChanged', { detail: { taskId: task.id, newStatus } }));
    } catch (err: any) {
      // Revert on error
      setTasks(prevTasks => 
        prevTasks.map(t => 
          t.id === task.id ? { ...t, task_status: task.task_status } : t
        )
      );
      setError('Failed to update task status');
    }
  };

  // Filter tasks based on active tab
  const filteredTasks = tasks.filter(task => {
    if (activeTab === 'all') return true;
    if (activeTab === 'todo') return task.task_status !== 'Done';
    if (activeTab === 'done') return task.task_status === 'Done';
    return true;
  });

  // Categorize tasks based on due date
  const categorizeTasks = (): TaskCategory[] => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    const categories: TaskCategory[] = [
      { name: 'Today', count: 0, tasks: [] },
      { name: 'Overdue', count: 0, tasks: [] },
      { name: 'Next', count: 0, tasks: [] },
      { name: 'Unscheduled', count: 0, tasks: [] }
    ];

    filteredTasks.forEach(task => {
      if (!task.task_due_date) {
        categories[3]!.tasks.push(task);
        categories[3]!.count++;
        return;
      }
      
      const dueDate = new Date(task.task_due_date);
      const dueDateStr = dueDate.toISOString().split('T')[0];
      
      if (dueDateStr === todayStr) {
        categories[0]!.tasks.push(task);
        categories[0]!.count++;
      } else if (dueDate < today && task.task_status !== 'Done') {
        // Only show overdue if task is not done
        categories[1]!.tasks.push(task);
        categories[1]!.count++;
      } else if (dueDate <= new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)) {
        categories[2]!.tasks.push(task);
        categories[2]!.count++;
      } else {
        categories[3]!.tasks.push(task);
        categories[3]!.count++;
      }
    });

    return categories;
  };

  const taskCategories = categorizeTasks();

  // Toggle category expansion
  const toggleCategory = (categoryName: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryName)) {
        newSet.delete(categoryName);
      } else {
        newSet.add(categoryName);
      }
      return newSet;
    });
  };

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
      <DashboardCard title="My Tasks">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        </div>
      </DashboardCard>
    );
  }

  if (error) {
    return (
      <DashboardCard title="My Tasks">
        <div className="text-red-600 text-center py-4">
          {error}
          <button 
            onClick={() => window.location.reload()} 
            className="ml-2 text-purple-600 hover:text-purple-800 underline"
          >
            Retry
          </button>
        </div>
      </DashboardCard>
    );
  }

  return (
    <DashboardCard title="My Tasks">
      {/* Tabs */}
      <div className="flex space-x-1 mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TaskTab)}
            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === tab.id
                ? 'bg-purple-100 text-purple-700'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Task Categories */}
      <div className="space-y-4">
        {taskCategories.map((category) => (
          <div key={category.name} className="border border-gray-200 rounded-lg">
            <button
              onClick={() => toggleCategory(category.name)}
              className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center space-x-2">
                <svg 
                  className={`w-4 h-4 text-gray-500 transition-transform ${
                    expandedCategories.has(category.name) ? 'rotate-90' : ''
                  }`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <span className="text-sm font-medium text-gray-900">{category.name}</span>
              </div>
              <span className="text-sm text-gray-500">{category.count}</span>
            </button>
            
            {category.tasks.length > 0 && expandedCategories.has(category.name) && (
              <div className="p-3 space-y-2">
                {category.tasks.map((task, index) => (
                  <div key={`${task.id}-${category.name}-${index}`} className="flex items-center space-x-3">
                    <button
                      onClick={() => handleTaskToggle(task)}
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                        task.task_status === 'Done' 
                          ? 'bg-green-500 border-green-500' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {task.task_status === 'Done' && (
                        <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <p className={`text-sm ${task.task_status === 'Done' ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                          {task.task_name || 'Untitled Task'}
                        </p>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusChipColor(task.task_status)}`}>
                          {task.task_status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">
                        {task.club_name || 'Unknown Club'} / {task.task_project_name || task.task_project || 'Unknown Project'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </DashboardCard>
  );
}
