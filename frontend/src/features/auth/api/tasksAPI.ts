import { api } from "@/shared/lib/api"
import type { User, Task } from "../types"

export async function getUserTasks(user: User): Promise<Task> {
  return await api.get(`user/${user.id}/projects/tasks`)
}

export async function postUserTask(user: User, task: Task): Promise<Task> {
  return await api.get(`user/${user.id}/projects/tasks`)
}