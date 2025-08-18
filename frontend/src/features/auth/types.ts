// ---------- Canonical app models ----------
export interface User {
  id: number
  name: string
  email: string
}

export interface AuthResponse {
  access: string   // DRF authtoken
  user: User
}

// ---------- Request bodies sent to backend ----------
export type LoginBody = {
  username: string
  password: string
}

export type SignupBody = {
  username: string
  password: string
  email?: string
}

// ---------- Raw backend responses (as returned by DRF) ----------
export type DRFTokenResponse = {
  token: string
  user_id: number
  username: string
  // email is not guaranteed by the login endpoint; signup may echo it
  email?: string
}

// ---------- Form value shapes (UI-only) ----------
export type LoginFormValues = LoginBody

export type SignupFormValues = {
  username: string
  password: string
  confirmPassword?: string // used only client-side for confirmation; never sent
  email?: string
}

// ---------- DRF error payload ----------
export type DRFFieldErrors = Record<string, string[]>
