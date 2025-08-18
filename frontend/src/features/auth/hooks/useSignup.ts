import { useState } from "react"
import { signup } from "../api/authApi"
import type { SignupBody, DRFFieldErrors } from "../types"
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
      const detail = e?.response?.data?.detail
      const fieldErrors: DRFFieldErrors | undefined = e?.response?.data
      if (!detail && fieldErrors) {
        // flatten first field error for generic message
        const first = Object.values(fieldErrors)[0]
        setError(Array.isArray(first) ? first.join(" ") : "Signup failed")
      } else {
        setError(detail ?? "Signup failed")
      }
      throw e
    } finally { setLoading(false) }
  }
  return { mutate, loading, error }
}
