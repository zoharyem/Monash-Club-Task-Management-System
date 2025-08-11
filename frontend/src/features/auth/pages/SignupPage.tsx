import SignupForm from "../components/SignupForm"
export default function LoginPage() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-100">
      <div className="bg-white rounded-lg shadow-lg p-6 w-96">
        <h1 className="text-2xl font-semibold mb-2">CS-17 Task Management System</h1>
        <p className="text-slate-600 mb-6">Create an account</p>
        <SignupForm />
      </div>
    </div>
  )
}