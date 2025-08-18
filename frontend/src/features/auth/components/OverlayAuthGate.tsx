import { useEffect, useState } from "react"
import AuthOverlay from "./AuthOverlay"

function isAuthed() {
    // If you already have an auth store/hook, replace with that:
    return !!localStorage.getItem("access_token")
}

type Props = { children: React.ReactNode }

export default function OverlayAuthGate({ children }: Props) {
    const [authed, setAuthed] = useState<boolean>(isAuthed())

    // Listen for login events (set this in your login/signup success handlers)
    useEffect(() => {
        const onAuth = () => setAuthed(isAuthed())
        window.addEventListener("auth:changed", onAuth)
        return () => window.removeEventListener("auth:changed", onAuth)
    }, [])

    return (
        <div className="relative min-h-screen">
            {children}
            {!authed && (
                <AuthOverlay initialMode="signup" />
            )}
        </div>
    )
}
