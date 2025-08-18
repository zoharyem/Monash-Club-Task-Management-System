import { useMutation } from "@tanstack/react-query"
import { login } from "../api/authApi"
import { useAuthCtx } from "./useAuth"
import type { LoginBody, AuthResponse } from "../types"

export function useLogin() {
  const { setAuth } = useAuthCtx()

  return useMutation<AuthResponse, any, LoginBody>({
    mutationFn: login,
    onSuccess: (data) => {
      setAuth(data) // persists token & user (your provider)
      window.dispatchEvent(new Event("auth:changed"))
    },
  })
}
