import { api } from "@/shared/lib/api"
import type { User, Club, Project, Task as _Task, Membership } from "../types"

export type Task = _Task

export async function getUserTasks(user: User): Promise<Task[]> {
    const response = await api.get(`user/${user.name}/tasks`)
    return response.data
}

export async function getUserMemeberships(user: User): Promise<Membership[]> {
    const response = await api.get(`user/${user.name}/memberships`)
    return response.data
}

// no endpoint
export async function getUserClubs(user: User): Promise<Club[]> {
    const response = await api.get(`user/${user.name}/clubs`)
    return response.data
}

export async function getUserProjects(user: User): Promise<Project[]> {
    const response = await api.get(`user/${user.name}/projects`)
    return response.data
}

//add task

//edit task

//delete task