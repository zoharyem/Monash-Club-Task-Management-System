// src/features/auth/validations.ts (add/replace signupSchema)
import { z } from "zod"

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})
export type LoginSchema = z.infer<typeof loginSchema>

export const signupSchema = loginSchema.extend({
  name: z.string().min(2),
  confirmPassword: z.string().min(8),
}).refine((v) => v.password === v.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match",
})
export type SignupSchema = z.infer<typeof signupSchema>
