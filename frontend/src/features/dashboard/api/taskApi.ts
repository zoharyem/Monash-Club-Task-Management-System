import { api } from '../../../shared/lib/api';

export interface Task {
  id: number;
  task_name: string;
  task_desc: string;
  task_user: string;
  task_project: string;
  task_project_name: string; // Project name for display
  task_status: string;
  task_due_date: string;
  club_name: string;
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
  
  try {
    const response = await api.get(`/api/user/${username}/projects/tasks/`);
    return response.data;
  } catch (error) {
    // Return mock data for development if API fails
    return [
      {
        id: 1,
        task_name: 'Complete Project Setup',
        task_desc: 'Set up the initial project structure',
        task_user: username,
        task_project: '1',
        task_project_name: 'UniGames Project',
        task_status: 'To Do',
        task_due_date: new Date().toISOString().split('T')[0],
        club_name: 'Monash Judo'
      },
      {
        id: 2,
        task_name: 'Review Code',
        task_desc: 'Review the submitted code changes',
        task_user: username,
        task_project: '1',
        task_project_name: 'UniGames Project',
        task_status: 'Done',
        task_due_date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        club_name: 'Monash Judo'
      },
      {
        id: 3,
        task_name: 'Update Documentation',
        task_desc: 'Update project documentation',
        task_user: username,
        task_project: '2',
        task_project_name: 'Chess Club Website',
        task_status: 'To Do',
        task_due_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        club_name: 'Chess Club'
      }
    ];
  }
};

// Fetch tasks for a specific project
export const fetchProjectTasks = async (clubSlug: string, projectId: number): Promise<Task[]> => {
  const response = await api.get(`/api/club/${clubSlug}/${projectId}/tasks/`);
  return response.data;
};

// Update task status
export const updateTaskStatus = async (
  clubSlug: string, 
  projectId: number, 
  taskId: number, 
  status: string
): Promise<Task> => {
  try {
    const response = await api.patch(`/api/club/${clubSlug}/${projectId}/${taskId}/`, {
      task_status: status
    });
    return response.data;
  } catch (error) {
    // For development, just return a mock response
    // This should be removed when the actual API is working
    return {
      id: taskId,
      task_name: 'Mock Task',
      task_desc: 'Mock description',
      task_user: 'current_user',
      task_project: projectId.toString(),
      task_project_name: 'Mock Project',
      task_status: status,
      task_due_date: new Date().toISOString().split('T')[0],
      club_name: clubSlug
    };
  }
};

// Get available task statuses (including "Done" as a required option)
export const getAvailableTaskStatuses = (): string[] => {
  return ['To Do', 'In Progress', 'Done', 'Blocked'];
};

// Fetch all projects for the current user
export const fetchUserProjects = async (username: string): Promise<Project[]> => {
  try {
    const response = await api.get(`/api/user/${username}/projects/`);
    return response.data;
  } catch (error) {
    // Return mock data for development
    return [
      {
        id: 1,
        project_name: 'UniGames Project',
        club: 'Monash Judo'
      },
      {
        id: 2,
        project_name: 'Chess Club Website',
        club: 'Chess Club'
      }
    ];
  }
};

// Fetch task statuses for a project
export const fetchProjectTaskStatuses = async (clubSlug: string, projectId: number): Promise<TaskStatus[]> => {
  const response = await api.get(`/api/club/${clubSlug}/${projectId}/task-statuses/`);
  return response.data;
};
