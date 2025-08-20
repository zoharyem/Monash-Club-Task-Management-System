import { api } from "@/shared/lib/api"
import type { User, Task as _Task } from "../types"

export type Task = _Task

export async function getUserTasks(user: User): Promise<Task[]> {
    const response = await api.get(`user/${user.name}/tasks`)
    return response.data
}

export async function postUserTask(user: User): Promise<Task> {
  return await api.get(`user/${user.id}/projects/tasks`)
}