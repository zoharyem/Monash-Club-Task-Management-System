import { api } from "@/shared/lib/api"
import type { User, Club, Project, Task as _Task, Membership } from "../../auth/types"

export type Task = _Task

export async function getUserTasks(user: User): Promise<Task[]> {
    const response = await api.get(`user/${user.username}/tasks`)
    return response.data
}

export async function postUserTasks(user: User, task: Task): Promise<Task[]> {
    const response = await api.post(`user/${user.username}/tasks`, task)
    return response.data
}

export async function postUserSubtask(user: User, parentTask: Task, subTask: Partial<Task>): Promise<Task> {
    const response = await api.post(`user/${user.username}/${parentTask.club_slug}/${parentTask.task_project_id}/${parentTask.id}/subtasks/`, subTask)
    return response.data
}

export async function deleteTask(user: { username: string }, task: Task): Promise<Task> {
    const response = await api.delete(`user/${user.username}/${task.club_slug}/${task.task_project_id}/${task.id}/`);
    return response.data;
}

export async function patchTask(user: { username: string }, task: Task, updates: Partial<Task>): Promise<Task> {
    const response = await api.patch(`user/${user.username}/${task.club_slug}/${task.task_project_id}/${task.id}/`, updates);
    return response.data;
}

export async function getUserMemeberships(user: User): Promise<Membership[]> {
    const response = await api.get(`user/${user.username}/memberships`)
    return response.data
}

// no endpoint
export async function getUserClubs(user: User): Promise<Club[]> {
    const response = await api.get(`user/${user.username}/clubs`)
    return response.data
}

export async function getUserProjects(user: User): Promise<Project[]> {
    const response = await api.get(`user/${user.username}/projects`)
    return response.data
}

// Helper function to fetch a single task by ID
async function fetchTaskById(clubSlug: string, projectId: number, taskId: number): Promise<Task | null> {
    try {
        const response = await api.get(`club/${clubSlug}/${projectId}/tasks/${taskId}/`);
        return response.data;
    } catch (error) {
        console.error(`Failed to fetch task ${taskId}:`, error);
        return null;
    }
}

// Helper function to check if a value is a subtask ID (number) rather than a full task object
function isSubtaskId(subtask: any): subtask is number {
    return typeof subtask === 'number';
}

// Enrich tasks by fetching full subtask data when only IDs are present
export async function enrichTasksWithSubtasks(tasks: Task[]): Promise<Task[]> {
    const enrichedTasks = await Promise.all(
        tasks.map(async (task) => {
            // Check if task has subtasks and if they are just IDs
            if (task.task_subtasks && task.task_subtasks.length > 0) {
                const firstSubtask = task.task_subtasks[0];

                // If subtasks are IDs (numbers), fetch full task objects
                if (isSubtaskId(firstSubtask)) {
                    const subtaskIds = task.task_subtasks as unknown as number[];

                    // Fetch all subtasks in parallel
                    const subtaskPromises = subtaskIds.map(id =>
                        fetchTaskById(task.club_slug, task.task_project_id, id)
                    );

                    const fetchedSubtasks = await Promise.all(subtaskPromises);

                    // Filter out any null results (failed fetches) and assign to task
                    const validSubtasks = fetchedSubtasks.filter((st): st is Task => st !== null);

                    return {
                        ...task,
                        task_subtasks: validSubtasks
                    };
                }
            }

            // Return task as-is if no subtasks or subtasks are already full objects
            return task;
        })
    );

    return enrichedTasks;
}