import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { signupSchema, type SignupSchema } from "../validations"
import { useSignup } from "../hooks/useSignup"
import { useState, useEffect } from "react"

export default function SignupForm() {
  const { register, handleSubmit, formState: { errors }, watch } =
    useForm<SignupSchema>({ resolver: zodResolver(signupSchema) })
  const { mutate, loading, error } = useSignup()
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const watchedPassword = watch("password")

  useEffect(() => {
    setPassword(watchedPassword || "")
  }, [watchedPassword])

  const getPasswordStrength = (password: string) => {
    if (!password) return { score: 0, label: "", color: "text-gray-400" }
    
    let score = 0
    if (password.length >= 8) score++
    if (/[A-Z]/.test(password)) score++
    if (/[a-z]/.test(password)) score++
    if (/[0-9]/.test(password)) score++
    if (/[^A-Za-z0-9]/.test(password)) score++

    if (score <= 2) return { score, label: "Weak", color: "text-red-500" }
    if (score <= 3) return { score, label: "Fair", color: "text-yellow-500" }
    if (score <= 4) return { score, label: "Good", color: "text-blue-500" }
    return { score, label: "Strong", color: "text-green-500" }
  }

  const passwordStrength = getPasswordStrength(password)

  const requirements = [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "One uppercase letter", met: /[A-Z]/.test(password) },
    { label: "One lowercase letter", met: /[a-z]/.test(password) },
    { label: "One number", met: /[0-9]/.test(password) },
    { label: "One special character", met: /[^A-Za-z0-9]/.test(password) }
  ]

  const onSubmit = async (values: SignupSchema) => {
    const { confirmPassword, ...body } = values
    await mutate(body)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-sm">
      <div className="text-xs text-gray-600 mb-4">
        <span className="text-red-500">*</span> indicates required fields
      </div>
      <div>
        <label className="block text-sm">Username <span className="text-red-500">*</span></label>
        <input className="w-full rounded border p-2" {...register("username")} />
        {errors.username && <p className="text-red-600 text-sm">{errors.username.message}</p>}
      </div>
      <div>
        <label className="block text-sm">Email <span className="text-red-500">*</span></label>
        <input 
          type="email" 
          className="w-full rounded border p-2" 
          placeholder="Enter your email address"
          {...register("email")} 
        />
        {errors.email && <p className="text-red-600 text-sm">{errors.email.message}</p>}
      </div>
      <div>
        <label className="block text-sm">Password</label>
        <div className="relative">
          <input 
            type={showPassword ? "text" : "password"} 
            className="w-full rounded border p-2 pr-10" 
            {...register("password")} 
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
          >
            {showPassword ? "👁️" : "👁️‍🗨️"}
          </button>
        </div>
        
        {/* Password strength indicator */}
        {password && (
          <div className="mt-2">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm text-gray-600">Strength:</span>
              <span className={`text-sm font-medium ${passwordStrength.color}`}>
                {passwordStrength.label}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${
                  passwordStrength.score <= 2 ? 'bg-red-500' :
                  passwordStrength.score <= 3 ? 'bg-yellow-500' :
                  passwordStrength.score <= 4 ? 'bg-blue-500' : 'bg-green-500'
                }`}
                style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Password requirements */}
        <div className="mt-2 space-y-1">
          <p className="text-xs text-gray-600 font-medium">Requirements:</p>
          {requirements.map((req, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className={`text-xs ${req.met ? 'text-green-500' : 'text-gray-400'}`}>
                {req.met ? '✓' : '○'}
              </span>
              <span className={`text-xs ${req.met ? 'text-green-600' : 'text-gray-500'}`}>
                {req.label}
              </span>
            </div>
          ))}
        </div>

        {/* Password examples and tips */}
        <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-xs text-blue-800 font-medium mb-2">💡 Password Tips:</p>
          <div className="space-y-1">
            <p className="text-xs text-blue-700">• Use a mix of letters, numbers, and symbols</p>
            <p className="text-xs text-blue-700">• Avoid common words or personal information</p>
            <p className="text-xs text-blue-700">• Consider using a passphrase: "MyCat@Monash2024!"</p>
            <p className="text-xs text-blue-700">• Examples: "Secure#Pass123", "Monash@Club2024!"</p>
          </div>
        </div>

        {errors.password && <p className="text-red-600 text-sm mt-1">{errors.password.message}</p>}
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
