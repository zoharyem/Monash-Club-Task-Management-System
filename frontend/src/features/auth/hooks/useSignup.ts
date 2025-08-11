import { useState } from "react"
import { signup } from "../api/authApi"
import type { SignupBody } from "../types"
import { useAuthCtx } from "../AuthProvider"

export function useSignup() {
  const { setAuth } = useAuthCtx()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const mutate = async (body: SignupBody) => {
    try {
      setError(null); setLoading(true)
      const data = await signup(body)
      setAuth(data)
      return data
    } catch (e: any) {
      setError(e?.response?.data?.detail ?? "Signup failed")
      throw e
    } finally { setLoading(false) }
  }
  return { mutate, loading, error }
}
