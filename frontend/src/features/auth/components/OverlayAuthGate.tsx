import { useEffect, useState } from "react"
import { useAuthCtx } from "../AuthProvider"
import AuthOverlay from "./AuthOverlay"

export default function OverlayAuthGate({ children }: { children: React.ReactNode }) {
  const { user } = useAuthCtx()
  const [authed, setAuthed] = useState(!!user)

  useEffect(() => {
    const onChange = () => setAuthed(!!localStorage.getItem("access_token"))
    window.addEventListener("auth:changed", onChange)
    return () => window.removeEventListener("auth:changed", onChange)
  }, [])

  useEffect(() => { setAuthed(!!user) }, [user])

  return (
    <div className="relative min-h-screen">
      {children}
      {!authed && <AuthOverlay initialMode="signup" />}
    </div>
  )
}
