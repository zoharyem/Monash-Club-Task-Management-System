import { api } from '../../../shared/lib/api';
import { Task as _Task } from '@/features/auth/types';

export type Task = _Task;
export interface TaskStatus {
  id: number;
  task_status_name: string;
  task_status_project: number;
}

export interface Project {
  id: number;
  project_name: string;
  club: string;
}

// Fetch all tasks for the current user
export const fetchUserTasks = async (username: string): Promise<Task[]> => {
  if (!username) {
    throw new Error('Username is required');
  }
  
  try {
    const response = await api.get(`user/${username}/tasks`);
    return response.data;
  } catch (error) {
    // Return mock data for development if API fails
    return [];
  }
};

// Fetch tasks for a specific project
export const fetchProjectTasks = async (clubSlug: string, projectId: number): Promise<Task[]> => {
  const response = await api.get(`club/${clubSlug}/${projectId}/tasks/`);
  return response.data;
};


// Get available task statuses (including "Done" as a required option)
export const getAvailableTaskStatuses = (): string[] => {
  return ['To Do', 'In Progress', 'Done', 'Blocked'];
};

// Fetch all projects for the current user
export const fetchUserProjects = async (username: string): Promise<Project[]> => {
  try {
    const response = await api.get(`user/${username}/projects/`);
    return response.data;
  } catch (error) {
    // Return mock data for development
    return [];
  }
};

// Fetch task statuses for a project
export const fetchProjectTaskStatuses = async (clubSlug: string, projectId: number): Promise<TaskStatus[]> => {
  const response = await api.get(`club/${clubSlug}/${projectId}/task-statuses/`);
  return response.data;
};
