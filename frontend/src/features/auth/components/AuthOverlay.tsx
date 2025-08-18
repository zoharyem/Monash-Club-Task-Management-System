import { useState } from "react"
import Dashboard from "@/features/dashboard/pages/Dashboard"
import LoginForm from "../components/LoginForm"   // your existing form component
import SignupForm from "../components/SignupForm" // your existing form component

type Mode = "login" | "signup"
type Props = { initialMode?: Mode }

export default function AuthOverlay({ initialMode = "signup" }: Props) {
    const [mode, setMode] = useState<Mode>(initialMode)

    return (
        <div className="fixed inset-0 z-40">
            {/* Background (blur + slight scale) */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="h-full w-full filter blur-md scale-[1.02]">
                    <Dashboard />
                </div>
                <div className="absolute inset-0 bg-black/20" />
            </div>

            {/* Modal */}
            <div className="relative z-50 min-h-screen flex items-center justify-center p-4">
                <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl p-8 w-full max-w-md border border-white/40">
                    <h1 className="text-2xl font-semibold mb-2">
                        {mode === "signup" ? "Create your account" : "Welcome back"}
                    </h1>
                    <p className="text-slate-600 mb-6">
                        {mode === "signup"
                            ? "Sign up to start managing tasks."
                            : "Log in to continue to your dashboard."}
                    </p>

                    {mode === "signup" ? <SignupForm onSuccess={handleAuthSuccess} /> : <LoginForm onSuccess={handleAuthSuccess} />}

                    <div className="mt-6 text-sm text-slate-700">
                        {mode === "signup" ? (
                            <span>
                                Already have an account?{" "}
                                <button
                                    className="underline underline-offset-4 hover:opacity-80"
                                    onClick={() => setMode("login")}
                                >
                                    Log in
                                </button>
                            </span>
                        ) : (
                            <span>
                                New here?{" "}
                                <button
                                    className="underline underline-offset-4 hover:opacity-80"
                                    onClick={() => setMode("signup")}
                                >
                                    Create an account
                                </button>
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

function handleAuthSuccess(token: string) {
    // Save token, then notify gate to hide overlay
    localStorage.setItem("access_token", token)
    window.dispatchEvent(new Event("auth:changed"))
}
