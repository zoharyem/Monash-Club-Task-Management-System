import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Task, fetchUserTasks } from '../api/taskApi';
import { useAuthCtx } from '../../auth/AuthProvider';

interface TaskContextType {
    tasks: Task[];
    loading: boolean;
    error: string | null;
    refreshTasks: () => Promise<void>;
}

const TaskContext = createContext<TaskContextType | null>(null);

export const useTaskContext = () => {
    const context = useContext(TaskContext);
    if (!context) {
        throw new Error('useTaskContext must be used within a TaskProvider');
    }
    return context;
};

interface TaskProviderProps {
    children: React.ReactNode;
}

export const TaskProvider: React.FC<TaskProviderProps> = ({ children }) => {
    const { user } = useAuthCtx();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refreshTasks = useCallback(async () => {
        if (!user?.username) {
            setTasks([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const fetchedTasks = await fetchUserTasks(user.username);
            setTasks(fetchedTasks);
        } catch (err: any) {
            setError(err?.response?.data?.detail || 'Failed to load tasks');
            console.error('Failed to load tasks:', err);
        } finally {
            setLoading(false);
        }
    }, [user?.username]);

    // Load tasks on mount and when user changes
    useEffect(() => {
        refreshTasks();
    }, [refreshTasks]);

    // Listen for task status changes and refresh
    useEffect(() => {
        const handleTaskStatusChange = () => {
            refreshTasks();
        };

        window.addEventListener('taskStatusChanged', handleTaskStatusChange);

        return () => {
            window.removeEventListener('taskStatusChanged', handleTaskStatusChange);
        };
    }, [refreshTasks]);

    const value: TaskContextType = {
        tasks,
        loading,
        error,
        refreshTasks
    };

    return (
        <TaskContext.Provider value={value}>
            {children}
        </TaskContext.Provider>
    );
};
