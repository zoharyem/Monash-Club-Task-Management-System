import { useState } from "react"
import { useAuthCtx } from "../AuthProvider"
import { logout } from "../api/authApi"

export function useLogout() {
  const { clearAuth } = useAuthCtx()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const mutate = async () => {
    try {
      setError(null)
      setLoading(true)
      await logout()
      clearAuth()
    } catch (e: any) {
      setError(e?.response?.data?.detail ?? "Logout failed")
      // Even if the API call fails, clear local auth state
      clearAuth()
      throw e
    } finally {
      setLoading(false)
    }
  }

  return { mutate, loading, error }
}
