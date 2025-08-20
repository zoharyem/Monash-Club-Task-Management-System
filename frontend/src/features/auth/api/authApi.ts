import { api } from "@/shared/lib/api"
import type { AuthResponse, DRFTokenResponse, LoginBody, SignupBody } from "../types"

export async function login(body: LoginBody): Promise<AuthResponse> {
  const { data } = await api.post<DRFTokenResponse>("login/", body)
  return {
    access: data.token,
    user: { id: data.user_id, name: data.username, email: "" }
  }
}

export async function signup(body: SignupBody): Promise<AuthResponse> {
  const { username, password, email } = body
  const { data } = await api.post<DRFTokenResponse>("signup/", { username, password, email })
  return {
    access: data.token,
    user: { id: data.user_id, name: data.username, email: data.email ?? email ?? "" }
  }
}
