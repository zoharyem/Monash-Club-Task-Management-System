import { useState } from "react"
import { login } from "../api/authApi"
import type { LoginBody } from "../types"
import { useAuthCtx } from "../AuthProvider"


export function useLogin() {
  const { setAuth } = useAuthCtx()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const mutate = async (body: LoginBody) => {
    try {
      setError(null); setLoading(true)
      const data = await login(body)
      setAuth(data)
      return data
    } catch (e: any) {
      setError(e?.response?.data?.detail ?? "Login failed")
      throw e
    } finally { setLoading(false) }
  }
  return { mutate, loading, error }
}