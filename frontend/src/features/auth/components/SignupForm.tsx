import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { signupSchema, type SignupSchema } from "../validations"
import { useSignup } from "../hooks/useSignup"

export default function SignupForm() {
  const { register, handleSubmit, formState: { errors } } =
    useForm<SignupSchema>({ resolver: zodResolver(signupSchema) })
  const { mutate, loading, error } = useSignup()

  const onSubmit = async (values: SignupSchema) => {
    const { confirmPassword, ...body } = values
    await mutate(body)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-sm">
      <div>
        <label className="block text-sm">Username</label>
        <input className="w-full rounded border p-2" {...register("username")} />
        {errors.username && <p className="text-red-600 text-sm">{errors.username.message}</p>}
      </div>
      <div>
        <label className="block text-sm">Email (optional)</label>
        <input className="w-full rounded border p-2" {...register("email")} />
        {errors.email && <p className="text-red-600 text-sm">{errors.email.message}</p>}
      </div>
      <div>
        <label className="block text-sm">Password</label>
        <input type="password" className="w-full rounded border p-2" {...register("password")} />
        {errors.password && <p className="text-red-600 text-sm">{errors.password.message}</p>}
      </div>
      <div>
        <label className="block text-sm">Confirm password</label>
        <input type="password" className="w-full rounded border p-2" {...register("confirmPassword")} />
        {errors.confirmPassword && <p className="text-red-600 text-sm">{errors.confirmPassword.message}</p>}
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <button disabled={loading} className="rounded bg-black text-white px-4 py-2 flex mx-auto hover:shadow-2xl transition-all">
        {loading ? "Creating account..." : "Create account"}
      </button>
    </form>
  )
}
