import { Task } from '../../features/dashboard/api/taskApi';

const RECENT_TASKS_KEY = 'recent_tasks';
const MAX_RECENT_TASKS = 10;

export interface RecentTaskAction {
    taskId: number;
    taskName: string;
    action: 'viewed' | 'created' | 'updated' | 'completed';
    timestamp: number;
    clubName: string;
    projectName: string;
}

export const getRecentTasks = (): RecentTaskAction[] => {
    try {
        const stored = localStorage.getItem(RECENT_TASKS_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error('Error loading recent tasks from localStorage:', error);
        return [];
    }
};

export const addRecentTask = (task: Task, action: RecentTaskAction['action']): void => {
    try {
        const recentTasks = getRecentTasks();

        const newAction: RecentTaskAction = {
            taskId: task.id,
            taskName: task.task_name,
            action,
            timestamp: Date.now(),
            clubName: task.club_name,
            projectName: task.task_project_name || task.task_project
        };

        // Remove any existing entry for this task
        const filteredTasks = recentTasks.filter(rt => rt.taskId !== task.id);

        // Add the new action at the beginning
        const updatedTasks = [newAction, ...filteredTasks].slice(0, MAX_RECENT_TASKS);

        localStorage.setItem(RECENT_TASKS_KEY, JSON.stringify(updatedTasks));

        // Dispatch event to notify components
        window.dispatchEvent(new CustomEvent('recentTasksUpdated'));
    } catch (error) {
        console.error('Error saving recent task to localStorage:', error);
    }
};

export const clearRecentTasks = (): void => {
    try {
        localStorage.removeItem(RECENT_TASKS_KEY);
        window.dispatchEvent(new CustomEvent('recentTasksUpdated'));
    } catch (error) {
        console.error('Error clearing recent tasks from localStorage:', error);
    }
};

export const getRecentTasksByAction = (action: RecentTaskAction['action']): RecentTaskAction[] => {
    return getRecentTasks().filter(task => task.action === action);
};

export const getRecentTasksByTimeframe = (hours: number = 24): RecentTaskAction[] => {
    const cutoff = Date.now() - (hours * 60 * 60 * 1000);
    return getRecentTasks().filter(task => task.timestamp > cutoff);
};
