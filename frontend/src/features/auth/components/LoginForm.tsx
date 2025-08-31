import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { loginSchema, type LoginSchema } from "../validations"
import { useLogin } from "../hooks/useLogin"

export default function LoginForm() {
  const { register, handleSubmit, formState: { errors } } =
    useForm<LoginSchema>({ resolver: zodResolver(loginSchema) })
  const { mutate, loading, error } = useLogin()

  const onSubmit = async (values: LoginSchema) => { await mutate(values) }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-sm">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
        <input 
          className="w-full rounded-lg border border-gray-300 p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200" 
          placeholder="Enter your username"
          {...register("username")} 
        />
        {errors.username && <p className="text-red-600 text-sm mt-1">{errors.username.message}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
        <input 
          type="password" 
          className="w-full rounded-lg border border-gray-300 p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200" 
          placeholder="Enter your password"
          {...register("password")} 
        />
        {errors.password && <p className="text-red-600 text-sm mt-1">{errors.password.message}</p>}
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <button disabled={loading} className="rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 flex mx-auto font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
        {loading ? "Signing in..." : "Sign in"}
      </button>
    </form>
  )
}
