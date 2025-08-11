export type User = { id: number; email: string; name?: string }

// Works if backend returns only { user } for now, and later { access, refresh, user }
export type AuthResponse =
  | { user: User; access?: string; refresh?: string }
  | { user: User }
export type LoginBody = { email: string; password: string }
export type SignupBody = { email: string; password: string; name?: string }
