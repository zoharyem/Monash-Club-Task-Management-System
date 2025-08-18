import { useMutation } from "@tanstack/react-query"
import { signup } from "../api/authApi"
import { useAuthCtx } from "./useAuth"
import type { SignupBody, AuthResponse, DRFFieldErrors } from "../types"

export function useSignup(form?: { setError?: (name: any, opts: any) => void }) {
  const { setAuth } = useAuthCtx()

  return useMutation<AuthResponse, any, SignupBody>({
    mutationFn: signup,
    onSuccess: (data) => {
      setAuth(data)
      window.dispatchEvent(new Event("auth:changed"))
    },
    onError: (err: any) => {
      const errors: DRFFieldErrors | undefined = err?.response?.data
      if (errors && form?.setError) {
        for (const [field, msgs] of Object.entries(errors)) {
          form.setError(field as any, { type: "server", message: msgs.join(" ") })
        }
      }
      // optional: console.debug("Signup error", errors)
    },
  })
}
