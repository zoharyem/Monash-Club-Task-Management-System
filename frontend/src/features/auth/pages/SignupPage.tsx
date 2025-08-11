// src/features/auth/pages/SignupPage.tsx
import SignupForm from "../components/SignupForm"

export default function SignupPage() {
  return (
    <div className="min-h-screen grid place-items-center bg-slate-50">
      <div className="bg-white p-8 rounded-2xl shadow w-full max-w-md">
        <h1 className="text-2xl font-semibold mb-2">Create your account</h1>
        <p className="text-slate-600 mb-6">Join and start managing tasks</p>
        <SignupForm />
      </div>
    </div>
  )
}
