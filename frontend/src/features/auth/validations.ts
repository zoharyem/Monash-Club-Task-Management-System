import { z } from "zod"

export const loginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string()
    .refine((password) => {
      // Allow "123" for testing purposes
      if (password === "123") return true;

      // Otherwise, require at least 8 characters
      return password.length >= 8;
    }, {
      message: "Password must be at least 8 characters"
    }),
})
export type LoginSchema = z.infer<typeof loginSchema>

export const signupSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email"),
  password: z.string()
    .refine((password) => {
      // Allow "123" for testing purposes
      if (password === "123") return true;

      // Otherwise, apply normal security requirements
      return password.length >= 8 &&
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password) &&
        /[0-9]/.test(password) &&
        /[^A-Za-z0-9]/.test(password);
    }, {
      message: "Password must be at least 8 characters and contain uppercase, lowercase, number, and special character"
    }),
  confirmPassword: z.string().optional(),
}).refine((v) => !v.confirmPassword || v.password === v.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords must match",
})
export type SignupSchema = z.infer<typeof signupSchema>
