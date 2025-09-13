import { api } from "@/shared/lib/api"
import type { User, Club, Project, Task as _Task, Membership } from "../types"

export type Task = _Task

export async function getUserTasks(user: User): Promise<Task[]> {
    const response = await api.get(`user/${user.username}/tasks`)
    return response.data
}

export async function postUserTasks(user: User, task: Task): Promise<Task[]> {
    const response = await api.post(`user/${user.username}/tasks/`, task)
    return response.data
}

export async function patchTask(user: { username: string }, task: Task, updates: Task): Promise<Task> {
    //get project id
  const response = await api.patch(`club/${task.club_name}/projectID/tasks/${task.task_project}/tasks/${task.id}/`, updates);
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

//add task

//edit task

//delete task