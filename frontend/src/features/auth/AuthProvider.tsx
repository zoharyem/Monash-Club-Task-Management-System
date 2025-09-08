import { createContext, useContext, useEffect, useMemo, useState } from "react"
import type { User, AuthResponse } from "./types"
import { authCookies } from "../../shared/lib/cookies"

type AuthCtx = { 
  user: User | null; 
  setAuth: (auth: AuthResponse) => void; 
  clearAuth: () => void;
  isAuthenticated: boolean;
}

const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  console.log("auth provider", user);

  useEffect(() => {
    // Load user data from cookies on mount
    const savedUser = authCookies.getUser()
    if (savedUser) {
      setUser(savedUser)
    }
  }, [])

  const setAuth = (auth: AuthResponse) => {
    // Store authentication data in cookies
    authCookies.setToken(auth.access)
    if (auth.refresh) {
      authCookies.setRefreshToken(auth.refresh)
    }
    authCookies.setUser(auth.user)
    
    setUser(auth.user)
    window.dispatchEvent(new Event("auth:changed"))
  }

  const clearAuth = () => {
    // Clear all authentication cookies
    authCookies.clear()
    setUser(null)
    window.dispatchEvent(new Event("auth:changed"))
  }

  const isAuthenticated = useMemo(() => {
    return !!user && !!authCookies.getToken()
  }, [user])

  const value = useMemo(() => ({ 
    user, 
    setAuth, 
    clearAuth, 
    isAuthenticated 
  }), [user, isAuthenticated])
  
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuthCtx() {
  const v = useContext(Ctx)
  if (!v) throw new Error("useAuthCtx must be used within AuthProvider")
  return v
}
