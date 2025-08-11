import { api } from "@/shared/lib/api"
import type { LoginBody, SignupBody, AuthResponse } from "../types"

export async function login(body: LoginBody): Promise<AuthResponse> {
  // Your backend can just return { user } for now
  const { data } = await api.post("/auth/login/", body)
  return data // { user } or { access, refresh, user }
}

export async function signup(body: SignupBody): Promise<AuthResponse> {
  const { data } = await api.post("/auth/signup/", body)
  return data
}

export async function logout() {
  try { await api.post("/auth/logout/") } catch { /* ok in dev */ }
}
