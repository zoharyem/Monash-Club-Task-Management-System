import { api } from "@/shared/lib/api"
import type { User, Club, Project, Task as _Task } from "../types"

export type Task = _Task

export async function getUserTasks(user: User): Promise<Task[]> {
    const response = await api.get(`user/${user.name}/tasks`)
    return response.data
}

export async function getUserClubs(user: User): Promise<Club[]> {
    const response = await api.get(`user/${user.name}/clubs`)
    return response.data
}

export async function getUserProjects(user: User): Promise<Project[]> {
    const response = await api.get(`user/${user.name}/projects`)
    return response.data
}

// export async function postUserTask(user: User): Promise<Task> {
//   const response = await api.post(`user/${user.name}/projects/tasks`)
//   return response.data
// }