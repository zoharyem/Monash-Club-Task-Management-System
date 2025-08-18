import { api } from "@/shared/lib/api"
import type {
  AuthResponse,
  DRFTokenResponse,
  LoginBody,
  SignupBody,
} from "../types"

export async function login(body: LoginBody): Promise<AuthResponse> {
  const { data } = await api.post<DRFTokenResponse>("login/", body)
  return {
    access: data.token,
    user: {
      id: data.user_id,
      name: data.username,
      email: "", // backend login response does not include email
    },
  }
}

export async function signup(body: SignupBody): Promise<AuthResponse> {
  const { username, password, email } = body
  const { data } = await api.post<DRFTokenResponse>("signup/", {
    username,
    password,
    email,
  })
  return {
    access: data.token,
    user: {
      id: data.user_id,
      name: data.username,
      // prefer backend echo, fall back to what we sent
      email: data.email ?? email ?? "",
    },
  }
}
