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
        <label className="block text-sm">Email</label>
        <input className="w-full rounded border p-2" {...register("email")} />
        {errors.email && <p className="text-red-600 text-sm">{errors.email.message}</p>}
      </div>
      <div>
        <label className="block text-sm">Password</label>
        <input type="password" className="w-full rounded border p-2" {...register("password")} />
        {errors.password && <p className="text-red-600 text-sm">{errors.password.message}</p>}
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <button disabled={loading} className="rounded bg-black text-white px-4 py-2 flex place-self-center-safe hover:shadow-2xl transition-all">
        {loading ? "Signing in..." : "Sign in"}
      </button>
    </form>
  )
}