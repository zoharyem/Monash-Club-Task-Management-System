import { api } from "@/shared/lib/api"
import type { AuthResponse, LoginBody, SignupBody } from "../types"

export async function login(body: LoginBody): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("login/", body)
  return data
}

export async function signup(body: SignupBody): Promise<AuthResponse> {
  const { username, password, email } = body
  const { data } = await api.post<AuthResponse>("signup/", { username, password, email })
  return data
}

export async function logout(): Promise<void> {
  await api.post("logout/")
}
