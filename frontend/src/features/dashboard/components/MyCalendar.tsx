import React, { useState, useEffect } from 'react';
import DashboardCard from './DashboardCard';
import { Task, fetchUserTasks } from '../api/taskApi';
import { useAuthCtx } from '../../auth/AuthProvider';

// Color schemes for clubs and projects
const CLUB_COLORS = {
  'Monash Judo': '#8B5CF6', // Purple
  'Chess Club': '#10B981', // Green
  'default': '#6B7280' // Gray
};

const PROJECT_COLORS = {
  'UniGames Project': '#F59E0B', // Amber
  'Chess Club Website': '#3B82F6', // Blue
  'default': '#EF4444' // Red
};

export default function MyCalendar() {
  const { user } = useAuthCtx();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [hoveredTask, setHoveredTask] = useState<Task | null>(null);
  const [customColors, setCustomColors] = useState<{
    clubs: Record<string, string>;
    projects: Record<string, string>;
  }>({
    clubs: { ...CLUB_COLORS },
    projects: { ...PROJECT_COLORS }
  });
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Load tasks
  const loadTasks = async () => {
    if (!user?.username) return;
    
    try {
      setLoading(true);
      const fetchedTasks = await fetchUserTasks(user.username);
      setTasks(fetchedTasks);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [user]);

  // Listen for task status changes
  useEffect(() => {
    const handleTaskStatusChange = () => {
      loadTasks();
    };

    window.addEventListener('taskStatusChanged', handleTaskStatusChange);
    
    return () => {
      window.removeEventListener('taskStatusChanged', handleTaskStatusChange);
    };
  }, [user]);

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
    const dateStr = new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toISOString().split('T')[0];
    return tasks.filter(task => task.task_due_date === dateStr);
  };

  // Get color for club (border)
  const getClubColor = (clubName: string) => {
    return customColors.clubs[clubName] || customColors.clubs.default;
  };

  // Get color for project (fill)
  const getProjectColor = (projectName: string) => {
    return customColors.projects[projectName] || customColors.projects.default;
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
              className={`h-20 p-1 border border-gray-100 rounded-lg ${
                isToday ? 'bg-blue-50 border-blue-200' : ''
              }`}
            >
              <div className={`text-sm font-medium mb-1 ${
                isToday ? 'text-blue-600' : isSunday ? 'text-red-500' : 'text-gray-900'
              }`}>
                {day}
              </div>
              
              {/* Tasks for this day */}
              <div className="space-y-1">
                {tasksForDay.slice(0, 2).map((task) => (
                  <div
                    key={task.id}
                    className="relative group"
                    onMouseEnter={() => setHoveredTask(task)}
                    onMouseLeave={() => setHoveredTask(null)}
                  >
                    <div
                      className="text-xs p-1 rounded truncate text-white font-medium cursor-pointer transition-all duration-200 hover:scale-105"
                      style={{
                        backgroundColor: getProjectColor(task.task_project_name || task.task_project),
                        border: `4px solid ${getClubColor(task.club_name)}`,
                        borderRightWidth: '8px'
                      }}
                      title={`${task.task_name} - ${task.task_status}\nClub: ${task.club_name}\nProject: ${task.task_project_name || task.task_project}`}
                    >
                      {task.task_name}
                    </div>
                    
                    {/* Hover tooltip with color picker */}
                    {hoveredTask?.id === task.id && (
                      <div className="absolute z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-3 min-w-64">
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
                      </div>
                    )}
                  </div>
                ))}
                {tasksForDay.length > 2 && (
                  <div className="text-xs text-gray-500 text-center">
                    +{tasksForDay.length - 2} more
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
