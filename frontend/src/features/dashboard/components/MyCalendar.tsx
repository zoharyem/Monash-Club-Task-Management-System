import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import DashboardCard from './DashboardCard';
import { Task } from '../api/taskApi';
import { addRecentTask } from '../../../shared/lib/recentTasks';
import { useTaskContext } from '../context/TaskContext';

// Generate random colors for clubs and projects
const generateRandomColor = () => {
  const colors = [
    '#8B5CF6', // Purple
    '#10B981', // Green
    '#F59E0B', // Amber
    '#3B82F6', // Blue
    '#EF4444', // Red
    '#EC4899', // Pink
    '#06B6D4', // Cyan
    '#84CC16', // Lime
    '#F97316', // Orange
    '#6366F1', // Indigo
    '#14B8A6', // Teal
    '#A855F7', // Violet
    '#22C55E', // Emerald
    '#F43F5E', // Rose
    '#0EA5E9', // Sky
    '#8B5A2B', // Brown
    '#64748B', // Slate
    '#DC2626', // Red-600
    '#059669', // Green-600
    '#7C3AED'  // Violet-600
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

export default function MyCalendar() {
  const { tasks, loading } = useTaskContext();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [hoveredTask, setHoveredTask] = useState<Task | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [customColors, setCustomColors] = useState<{
    clubs: Record<string, string>;
    projects: Record<string, string>;
  }>({
    clubs: {},
    projects: {}
  });

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Get the first day of the month and total days
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startingDayIndex = firstDayOfMonth.getDay();
  const totalDays = lastDayOfMonth.getDate();

  // Generate calendar days
  const calendarDays = [];

  // Add empty cells for days before the first day of the month
  for (let i = 0; i < startingDayIndex; i++) {
    calendarDays.push(null);
  }

  // Add all days of the month
  for (let day = 1; day <= totalDays; day++) {
    calendarDays.push(day);
  }

  // Get tasks for a specific date
  const getTasksForDate = (day: number) => {
    // Create date in local timezone
    const targetDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateStr = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}-${String(targetDate.getDate()).padStart(2, '0')}`;

    const tasksForDay = tasks.filter(task => {
      // Handle different date formats more robustly
      if (!task.task_due_date) return false;

      const dueDate = task.task_due_date as string;
      let taskDateStr = dueDate;

      // If the date includes time, extract just the date part
      if (dueDate?.includes('T')) {
        taskDateStr = dueDate.split('T')[0] ?? dueDate;
      }


      return taskDateStr === dateStr;
    });

    return tasksForDay;
  };

  // Get color for club (border)
  const getClubColor = (clubName: string) => {
    if (!customColors.clubs[clubName]) {
      const newColor = generateRandomColor();
      setCustomColors(prev => ({
        clubs: Object.assign({}, prev.clubs, { [clubName]: newColor }),
        projects: prev.projects
      }));
      return newColor;
    }
    return customColors.clubs[clubName];
  };

  // Get color for project (fill)
  const getProjectColor = (projectName: string) => {
    if (!customColors.projects[projectName]) {
      const newColor = generateRandomColor();
      setCustomColors(prev => ({
        clubs: prev.clubs,
        projects: Object.assign({}, prev.projects, { [projectName]: newColor })
      }));
      return newColor;
    }
    return customColors.projects[projectName];
  };

  // Change club color
  const changeClubColor = (clubName: string, newColor: string) => {
    setCustomColors(prev => ({
      ...prev,
      clubs: {
        ...prev.clubs,
        [clubName]: newColor
      }
    }));
  };

  // Change project color
  const changeProjectColor = (projectName: string, newColor: string) => {
    setCustomColors(prev => ({
      ...prev,
      projects: {
        ...prev.projects,
        [projectName]: newColor
      }
    }));
  };

  // Navigate to previous month
  const goToPreviousMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  // Navigate to next month
  const goToNextMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  // Go to today
  const goToToday = () => {
    setCurrentDate(new Date());
  };

  if (loading) {
    return (
      <DashboardCard title="My Calendar">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </DashboardCard>
    );
  }

  return (
    <DashboardCard title="My Calendar">
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={goToPreviousMonth}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="flex items-center space-x-4">
          <h4 className="text-lg font-medium text-gray-900">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h4>
          <button
            onClick={goToToday}
            className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
          >
            Today
          </button>
        </div>

        <button
          onClick={goToNextMonth}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Days of week header */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {daysOfWeek.map((day) => (
          <div key={day} className="text-center text-xs font-medium text-gray-500 py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="h-20" />;
          }

          const tasksForDay = getTasksForDate(day);
          const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString();
          const isSunday = index % 7 === 0;

          return (
            <div
              key={`day-${day}`}
              className={`h-24 p-1 border border-gray-100 rounded-lg flex flex-col ${isToday ? 'bg-blue-50 border-blue-200' : ''
                }`}
            >
              <div className={`text-sm font-medium mb-1 flex-shrink-0 ${isToday ? 'text-blue-600' : isSunday ? 'text-red-500' : 'text-gray-900'
                }`}>
                {day}
              </div>

              {/* Tasks for this day */}
              <div className="flex-1 overflow-hidden space-y-0.5">
                {tasksForDay.slice(0, 3).map((task) => (
                  <div
                    key={task.id}
                    className="relative group"
                    onMouseEnter={(e) => {
                      setHoveredTask(task);
                      setMousePosition({ x: e.clientX, y: e.clientY });
                    }}
                    onMouseLeave={() => setHoveredTask(null)}
                  >
                    <div
                      className="text-xs px-1 py-0.5 rounded text-white font-medium cursor-pointer transition-all duration-200 hover:scale-105 overflow-hidden"
                      style={{
                        backgroundColor: getProjectColor(task.task_project_name || task.task_project),
                        border: `2px solid ${getClubColor(task.club_name)}`,
                        borderRightWidth: '4px',
                        maxHeight: '20px',
                        lineHeight: '1.2'
                      }}
                      title={`${task.task_name} - ${task.task_status}\nClub: ${task.club_name}\nProject: ${task.task_project_name || task.task_project}`}
                      onClick={() => addRecentTask(task, 'viewed')}
                    >
                      <span className="block truncate">{task.task_name}</span>
                    </div>

                    {/* Hover tooltip with color picker - rendered via portal */}
                    {hoveredTask?.id === task.id && createPortal(
                      <div className="fixed z-[9999] bg-white border border-gray-200 rounded-lg shadow-lg p-3 min-w-64"
                        style={{
                          top: mousePosition.y + 10,
                          left: mousePosition.x + 10,
                          maxWidth: '300px',
                          pointerEvents: 'auto'
                        }}>
                        <div className="space-y-2">
                          <div>
                            <h4 className="font-medium text-gray-900">{task.task_name}</h4>
                            <p className="text-xs text-gray-500">{task.task_status}</p>
                          </div>

                          <div className="space-y-2">
                            <div>
                              <label className="text-xs font-medium text-gray-700">Club Color (Border)</label>
                              <div className="flex items-center space-x-2 mt-1">
                                <input
                                  type="color"
                                  value={getClubColor(task.club_name)}
                                  onChange={(e) => changeClubColor(task.club_name, e.target.value)}
                                  className="w-6 h-6 rounded border"
                                />
                                <span className="text-xs text-gray-600">{task.club_name}</span>
                              </div>
                            </div>

                            <div>
                              <label className="text-xs font-medium text-gray-700">Project Color (Fill)</label>
                              <div className="flex items-center space-x-2 mt-1">
                                <input
                                  type="color"
                                  value={getProjectColor(task.task_project_name || task.task_project)}
                                  onChange={(e) => changeProjectColor(task.task_project_name || task.task_project, e.target.value)}
                                  className="w-6 h-6 rounded border"
                                />
                                <span className="text-xs text-gray-600">
                                  {task.task_project_name || task.task_project}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>,
                      document.body
                    )}
                  </div>
                ))}
                {tasksForDay.length > 3 && (
                  <div className="text-xs text-gray-500 text-center">
                    +{tasksForDay.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </DashboardCard>
  );
}
