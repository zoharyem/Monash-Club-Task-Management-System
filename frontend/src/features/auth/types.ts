// Canonical app user and auth
export interface User {
        username: string,
        first_name: string,
        last_name: string,
        email: string
    }
export interface AuthResponse { 
  access: string; 
  user: User;
  refresh?: string; // Optional refresh token for token rotation
}

// Bodies sent to backend
export type LoginBody = { username: string; password: string }
export type SignupBody = { username: string; password: string; email?: string }

// Raw DRF response
export type DRFTokenResponse = { token: string; user_id: number; username: string; email?: string }

// Form values
export type LoginFormValues = LoginBody
export type SignupFormValues = { username: string; password: string; confirmPassword?: string; email?: string }

// DRF field errors
export type DRFFieldErrors = Record<string, string[]>

export type TaskStatus = "todo" | "in-progress" | "done"

export const taskStatuses: TaskStatus[] = ["todo", "in-progress", "done"]

//Tasks
export interface Task {
  id: number;
  task_user: string;
  club_name: string;
  club_slug: string
  task_project: string;
  task_project_id: number;
  task_status: TaskStatus;
  task_status_name?: string;
  task_name: string;
  task_desc: string;
  task_due_date: string;
  task_subtasks: Task[];
  username?: string
}


//clubs
export interface Club {
  club_name: string,
  club_desc: string,
  create_date: Date,
  club_slug: string,
}

//Projects
export interface Project {
  id: string,
  user: string,
  project: string,
  user_role: string[]
}

//Memberships
export interface Membership {
  user: string,
  club: string,
  roles: string[],  
  joined: string
}
