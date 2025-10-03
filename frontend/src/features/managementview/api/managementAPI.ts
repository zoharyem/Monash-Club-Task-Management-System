import { User, Task as _Task, Membership, Club, Project } from "@/features/auth/types"
import { api } from "@/shared/lib/api"

export type Task = _Task

//todo only admins should be bale to access this page.

//only admins of a club should be able to see the clubs task and vise versa for projects

export async function postUserTasks(user: User, task: Task): Promise<Task[]> {
    const response = await api.post(`user/${user.username}/tasks`, task)
    return response.data
}

export async function patchTask(task: Task, updates: Task): Promise<Task> {
    //get project id
  const response = await api.patch(`club/${task.club_name}/${task.task_project_id}/tasks/${task.id}/`, updates);
  return response.data;
}

// the following two functions needs to be chaged so that they only get clubs where the user is an admin.
export async function getUserClubs(user: User): Promise<Club[]> { // a function that gets all clubs where this user is an admin.
    const response = await api.get(`user/${user.username}/clubs/`)
    return response.data
}

export async function getUserProjects(user: User): Promise<Project[]> { // a function that gets all projects where this user is an admin.
    const response = await api.get(`user/${user.username}/projects`)
    return response.data
}

export async function getUserMemeberships(user: User): Promise<Membership[]> {
    const response = await api.get(`user/${user.username}/memberships`)
    return response.data
}