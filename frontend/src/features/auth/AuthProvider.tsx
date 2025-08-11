import { createContext, useContext, useMemo, useState, useEffect } from "react"
import type { User, AuthResponse } from "./types"

const mode = import.meta.env.VITE_AUTH_MODE

type AuthCtx = { user: User | null; setAuth: (auth: AuthResponse) => void; clearAuth: () => void }
const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const raw = localStorage.getItem("auth_user")
    if (raw) setUser(JSON.parse(raw))
  }, [])

  const setAuth = (auth: AuthResponse) => {
    // Store tokens only if present (future-proof for JWT)
    if ("access" in auth && auth.access) localStorage.setItem("access_token", auth.access)
    if ("refresh" in auth && auth.refresh) localStorage.setItem("refresh_token", auth.refresh)
    localStorage.setItem("auth_user", JSON.stringify(auth.user))
    setUser(auth.user)

    // If API truly returns nothing but a user later, you’re still covered.
    // If API returns nothing at all (dev stub), you can fabricate a dev token:
    if (mode === "none" && !localStorage.getItem("access_token")) {
      localStorage.setItem("access_token", "dev-noauth") // harmless placeholder
    }
  }

  const clearAuth = () => {
    localStorage.removeItem("access_token")
    localStorage.removeItem("refresh_token")
    localStorage.removeItem("auth_user")
    setUser(null)
  }

  const value = useMemo(() => ({ user, setAuth, clearAuth }), [user])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useAuthCtx = () => {
  const v = useContext(Ctx)
  if (!v) throw new Error("useAuthCtx must be used within AuthProvider")
  return v
}
