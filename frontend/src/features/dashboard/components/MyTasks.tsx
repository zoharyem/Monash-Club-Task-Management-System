import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import DashboardCard from './DashboardCard';
import { Task } from '../api/taskApi';
import { useAuthCtx } from '../../auth/AuthProvider';
import { addRecentTask } from '../../../shared/lib/recentTasks';
import { useTaskContext } from '../context/TaskContext';
import { patchTask } from '../../taskviews/api/tasksAPI';
import { TaskStatus, taskStatuses } from '../../auth/types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';

type TaskTab = 'all' | 'todo' | 'done';

interface TaskCategory {
  name: string;
  count: number;
  tasks: Task[];
}

export default function MyTasks() {
  const { user } = useAuthCtx();
  const { tasks, loading, error, refreshTasks } = useTaskContext();
  const [activeTab, setActiveTab] = useState<TaskTab>('all');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['Today', 'Overdue']));
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const tabs = [
    { id: 'all', label: 'All Tasks' },
    { id: 'todo', label: 'To Do' },
    { id: 'done', label: 'Done' }
  ];

  // Handle task status toggle
  const handleTaskToggle = async (task: Task) => {
    try {
      const newStatus = task.task_status === 'done' ? 'todo' : 'done';

      if (!user) {
        throw new Error('User not authenticated');
      }

      // Convert dashboard Task to auth Task format for patchTask
      const authTask = {
        id: task.id,
        task_user: task.task_user,
        club_name: task.club_name,
        club_slug: task.club_slug,
        task_project: task.task_project,
        task_project_id: task.task_project_id,
        task_status: task.task_status as any, // Convert string to TaskStatus
        task_name: task.task_name,
        task_desc: task.task_desc,
        task_due_date: task.task_due_date,
        task_subtasks: [] // Add required field
      };

      // Use the exact same function as TaskLists
      const updatedTask = await patchTask(user, authTask, { task_status: newStatus });

      // Track the task update in recent tasks
      addRecentTask(task, 'updated');

      // Refresh task data without page reload
      await refreshTasks();
    } catch (err) {
      console.log("failed to change status", err);
    }
  };

  const handleTaskClick = (task: Task) => {
    addRecentTask(task, 'viewed');
    setSelectedTask(task);
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    if (!selectedTask || !user) return;

    try {
      // Convert dashboard Task to auth Task format for patchTask
      const authTask = {
        id: selectedTask.id,
        task_user: selectedTask.task_user,
        club_name: selectedTask.club_name,
        club_slug: selectedTask.club_slug,
        task_project: selectedTask.task_project,
        task_project_id: selectedTask.task_project_id,
        task_status: selectedTask.task_status as any,
        task_name: selectedTask.task_name,
        task_desc: selectedTask.task_desc,
        task_due_date: selectedTask.task_due_date,
        task_subtasks: []
      };

      await patchTask(user, authTask, { task_status: newStatus });
      addRecentTask(selectedTask, 'updated');
      await refreshTasks();
      setSelectedTask(null);
    } catch (err) {
      console.log("failed to change status", err);
    }
  };

  // Filter tasks based on active tab
  const filteredTasks = tasks.filter(task => {
    if (activeTab === 'all') return true;
    if (activeTab === 'todo') return task.task_status !== 'done';
    if (activeTab === 'done') return task.task_status === 'done';
    return true;
  });

  // Calculate days overdue for a task
  const getDaysOverdue = (task: Task): number => {
    const today = new Date();
    const dueDate = new Date(task.task_due_date);
    const diffTime = today.getTime() - dueDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  // Categorize tasks based on due date
  const categorizeTasks = (): TaskCategory[] => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

    const categories: TaskCategory[] = [
      { name: 'Today', count: 0, tasks: [] },
      { name: 'Overdue', count: 0, tasks: [] },
      { name: 'Next', count: 0, tasks: [] }
    ];

    filteredTasks.forEach(task => {
      // Since task_due_date is required, we don't need to check for null
      const dueDate = new Date(task.task_due_date);
      const dueDateStr = dueDate.toISOString().split('T')[0];

      if (dueDateStr === todayStr) {
        categories[0]!.tasks.push(task);
        categories[0]!.count++;
      } else if (dueDate < today && task.task_status !== 'done') {
        // Only show overdue if task is not done
        categories[1]!.tasks.push(task);
        categories[1]!.count++;
      } else {
        // All other tasks (future dates) go in Next
        categories[2]!.tasks.push(task);
        categories[2]!.count++;
      }
    });

    // Sort overdue tasks by days overdue (most overdue first)
    categories[1]!.tasks.sort((a, b) => {
      const daysOverdueA = getDaysOverdue(a);
      const daysOverdueB = getDaysOverdue(b);
      return daysOverdueB - daysOverdueA; // Descending order (most overdue first)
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
            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === tab.id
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
                  className={`w-4 h-4 text-gray-500 transition-transform ${expandedCategories.has(category.name) ? 'rotate-90' : ''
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
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${task.task_status === 'done'
                        ? 'bg-green-500 border-green-500'
                        : 'border-gray-300 hover:border-gray-400'
                        }`}
                    >
                      {task.task_status === 'done' && (
                        <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                    <div
                      className="flex-1 cursor-pointer hover:bg-gray-50 p-1 rounded"
                      onClick={() => handleTaskClick(task)}
                    >
                      <div className="flex items-center space-x-2 mb-1">
                        <p className={`text-sm ${task.task_status === 'done' ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                          {task.task_name || 'Untitled Task'}
                        </p>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusChipColor(task.task_status)}`}>
                          {task.task_status}
                        </span>
                        {category.name === 'Overdue' && task.task_status !== 'done' && (
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800 border border-red-200">
                            {getDaysOverdue(task)} day{getDaysOverdue(task) !== 1 ? 's' : ''} overdue
                          </span>
                        )}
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

      {/* Task Details Popup */}
      {selectedTask && (
        <InspectTaskPopup
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </DashboardCard>
  );
}

// InspectTaskPopup component (copied from TaskLists.tsx)
interface InspectTaskPopupProps {
  task: Task;
  onClose: () => void;
  onStatusChange: (newStatus: TaskStatus) => void;
}

function InspectTaskPopup({ task, onClose, onStatusChange }: InspectTaskPopupProps) {
  const [statusOpen, setStatusOpen] = useState(false);

  const handleStatusSelect = (newStatus: TaskStatus) => {
    onStatusChange(newStatus);
    setStatusOpen(false);
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Background overlay */}
      <div
        className="absolute inset-0 bg-black/30"
        onClick={onClose}
      />

      {/* Popup panel */}
      <div className="absolute top-0 right-0 h-full w-96 bg-white  shadow-xl p-6 flex flex-col gap-4">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0 pr-4">
            <h2 className="text-xl font-bold truncate">{task.task_name}</h2>
            <p className="text-sm text-gray-500">{task.club_name}</p>
            <p className="text-sm text-gray-500">{task.task_project}</p>
          </div>

          {/* Status dropdown */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setStatusOpen(!statusOpen)}
              className="px-3 py-1 border rounded text-black flex items-center gap-1 hover:bg-gray-100 whitespace-nowrap"
            >
              {task.task_status}
              <FontAwesomeIcon icon={faChevronDown} size="xs" />
            </button>
            {statusOpen && (
              <div className="absolute right-0 mt-2 w-40 text-black bg-white border rounded shadow-lg z-10" style={{ transform: 'translateX(-100%)' }}>
                {taskStatuses.map((status) => (
                  <button
                    key={status}
                    className="w-full text-left px-3 py-2 hover:bg-gray-100"
                    onClick={() => handleStatusSelect(status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="border p-3 rounded bg-gray-50 text-black h-32 overflow-auto">
          {task.task_desc}
        </div>

        {/* Due date */}
        <p className="text-sm text-gray-600">Due: {task.task_due_date}</p>
      </div>
    </div>,
    document.body
  );
}
