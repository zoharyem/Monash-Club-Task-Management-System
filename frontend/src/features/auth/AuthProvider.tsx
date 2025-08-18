import { createContext, useContext, useEffect, useMemo, useState } from "react"
import type { User, AuthResponse } from "./types"

type AuthCtx = { user: User | null; setAuth: (auth: AuthResponse) => void; clearAuth: () => void }
const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const raw = localStorage.getItem("auth_user")
    if (raw) {
      try { setUser(JSON.parse(raw)) } catch {}
    }
  }, [])

  const setAuth = (auth: AuthResponse) => {
    localStorage.setItem("access_token", auth.access)
    localStorage.setItem("auth_user", JSON.stringify(auth.user))
    setUser(auth.user)
    window.dispatchEvent(new Event("auth:changed"))
  }

  const clearAuth = () => {
    localStorage.removeItem("access_token")
    localStorage.removeItem("auth_user")
    setUser(null)
    window.dispatchEvent(new Event("auth:changed"))
  }

  const value = useMemo(() => ({ user, setAuth, clearAuth }), [user])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuthCtx() {
  const v = useContext(Ctx)
  if (!v) throw new Error("useAuthCtx must be used within AuthProvider")
  return v
}
