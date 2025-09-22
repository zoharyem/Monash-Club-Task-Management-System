import { api } from '../../../shared/lib/api';

export interface Task {
  id: number;
  task_name: string;
  task_desc: string;
  task_user: string;
  task_project: string; // Project name from API
  task_project_id: number; // Project ID from API
  task_project_name: string; // Project name for display
  task_status: string;
  task_due_date: string;
  club_name: string;
  club_slug: string; // Club slug from API
}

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

  const response = await api.get(`user/${username}/tasks`);
  return response.data;
};

// Fetch tasks for a specific project
export const fetchProjectTasks = async (clubSlug: string, projectId: number): Promise<Task[]> => {
  const response = await api.get(`club/${clubSlug}/${projectId}/tasks/`);
  return response.data;
};

// Update task status
export const updateTaskStatus = async (
  username: string,
  clubSlug: string,
  projectId: number,
  taskId: number,
  status: string
): Promise<Task> => {
  const response = await api.patch(`user/${username}/${clubSlug}/${projectId}/${taskId}/`, {
    task_status: status
  });
  return response.data;
};

// Get available task statuses (including "Done" as a required option)
export const getAvailableTaskStatuses = (): string[] => {
  return ['To Do', 'In Progress', 'Done', 'Blocked'];
};

// Fetch all projects for the current user
export const fetchUserProjects = async (username: string): Promise<Project[]> => {
  const response = await api.get(`user/${username}/projects`);
  return response.data;
};

// Fetch task statuses for a project
export const fetchProjectTaskStatuses = async (clubSlug: string, projectId: number): Promise<TaskStatus[]> => {
  const response = await api.get(`club/${clubSlug}/${projectId}/task-statuses/`);
  return response.data;
};

// Fetch user memberships with notification flags
export const fetchUserMemberships = async (username: string): Promise<{
  club_memberships: any[];
  project_memberships: any[];
}> => {
  const response = await api.get(`user/${username}/memberships/`);
  return response.data;
};

// Dismiss a notification
export const dismissNotification = async (
  username: string,
  notificationType: string,
  membershipId: number
): Promise<void> => {
  await api.post(`user/${username}/dismiss/${notificationType}/${membershipId}/`);
};
