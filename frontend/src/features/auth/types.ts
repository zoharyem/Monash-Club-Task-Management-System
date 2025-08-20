// Canonical app user and auth
export interface User { id: number; name: string; email: string }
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

//Tasks
export type Task = {
    taskUser: User,
    taskProject: any, // TODO create project type
    taskName: String,
    taskDesc: String,
    taskDueDate: Date,
    taskSubtasks: Array<Task>,
    taskStatus: "todo" | ""
}

export type TaskStatus = "todo" | "in-progress" | "done"
