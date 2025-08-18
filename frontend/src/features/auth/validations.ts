import { z } from "zod"

export const loginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(8, "Password must be at least 8 characters"),
})
export type LoginSchema = z.infer<typeof loginSchema>

export const signupSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email").optional(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().optional(),
}).refine((v) => !v.confirmPassword || v.password === v.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords must match",
})
export type SignupSchema = z.infer<typeof signupSchema>
