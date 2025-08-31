import axios from "axios"
import { authCookies } from "./cookies"

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // Enable cookies to be sent with requests
})

// Request interceptor - cookies are automatically included when withCredentials: true
api.interceptors.request.use((config) => {
  // For token-based auth, we can still manually add the token if needed
  // But with cookies, the browser automatically includes them
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      // Clear authentication cookies on unauthorized response
      authCookies.clear()
      window.dispatchEvent(new Event("auth:changed"))
    }
    return Promise.reject(err)
  }
)
