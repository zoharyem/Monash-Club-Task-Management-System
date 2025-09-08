import { api } from "@/shared/lib/api"
import type { User, Club, Project, Task as _Task, Membership } from "../types"
import { getCookie } from "@/shared/lib/cookies"
import { AxiosRequestConfig } from "axios"

export type Task = _Task

const getUserAuthHeaderCfg = () => {
    const token = getCookie('auth_token');
    const headers = { "Authorization" : `Token ${token}` };
    return { headers };
}

export async function getUserTasks(user: User): Promise<Task[]> {
    const response = await api.get(`user/${user.name}/tasks`, getUserAuthHeaderCfg())
    return response.data;
}

export async function getUserMemeberships(user: User): Promise<Membership[]> {
    const response = await api.get(`user/${user.name}/memberships`, getUserAuthHeaderCfg())
    return response.data;
}

// no endpoint
export async function getUserClubs(user: User): Promise<Club[]> {
    const response = await api.get(`user/${user.name}/clubs`, getUserAuthHeaderCfg())
    return response.data;
}

export async function getUserProjects(user: User): Promise<Project[]> {
    const response = await api.get(`user/${user.name}/projects`, getUserAuthHeaderCfg())
    return response.data;
}

//add task

//edit task

//delete task