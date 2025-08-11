import { Navigate, Outlet } from "react-router-dom"
import { useAuthCtx } from "@/features/auth/AuthProvider"

const mode = import.meta.env.VITE_AUTH_MODE

export function RequireAuth() {
  if (mode === "none") return <Outlet />          // no lock in dev
  const { user } = useAuthCtx()
  return user ? <Outlet /> : <Navigate to="/login" replace />
}

export function RequireGuest() {
  if (mode === "none") return <Outlet />
  const { user } = useAuthCtx()
  return user ? <Navigate to="/" replace /> : <Outlet />
}
