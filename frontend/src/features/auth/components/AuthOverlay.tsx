import { useState, useEffect } from "react"
import LoginForm from "./LoginForm"
import SignupForm from "./SignupForm"
import Dashboard from "@/features/dashboard/pages/Dashboard"

type Mode = "login" | "signup"
export default function AuthOverlay({ initialMode = "signup" }: { initialMode?: Mode }) {
  const [mode, setMode] = useState<Mode>(initialMode)

  useEffect(() => {
    const handler = (e: Event) => {
      const ce = e as CustomEvent<{ mode: Mode }>
      if (ce.detail?.mode) setMode(ce.detail.mode)
    }
    window.addEventListener("auth:open", handler)
    return () => window.removeEventListener("auth:open", handler)
  }, [])

  return (
    <div className="fixed inset-0 z-40">
      {/* blurred background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="h-full w-full filter blur-md scale-[1.02]">
          <Dashboard />
        </div>
        <div className="absolute inset-0 bg-black/20" />
      </div>

      {/* modal */}
      <div className="relative z-50 min-h-screen flex items-center justify-center p-2 sm:p-4">
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl p-4 sm:p-8 w-full max-w-md border border-white/40 max-h-[95vh] sm:max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
          <div className="pb-4">
            <h1 className="text-xl sm:text-2xl font-semibold mb-2 text-gray-900">
              {mode === "signup" ? "Create your account" : "Welcome back"}
            </h1>
            <p className="text-slate-600 mb-6 text-sm sm:text-base">
              {mode === "signup" ? "Sign up to start managing tasks." : "Log in to continue to your dashboard."}
            </p>
          </div>

          <div className="pt-2 text-slate-600">
            {mode === "signup" ? <SignupForm /> : <LoginForm />}
          </div>

          <div className="mt-6 text-sm text-slate-700 pt-4">
            {mode === "signup" ? (
              <span>Already have an account?{" "}
                <button className="underline underline-offset-4 hover:opacity-80" onClick={() => setMode("login")}>
                  Log in
                </button>
              </span>
            ) : (
              <span>New here?{" "}
                <button className="underline underline-offset-4 hover:opacity-80" onClick={() => setMode("signup")}>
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
