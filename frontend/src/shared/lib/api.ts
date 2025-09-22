import axios from "axios"
import { authCookies, getCookie } from "./cookies"

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL : "/api", // required for deployment build
  withCredentials: true, // Enable cookies to be sent with requests
})

// Request interceptor - cookies are automatically included when withCredentials: true
api.interceptors.request.use((config) => {
  // For token-based auth, we can still manually add the token if needed
  // But with cookies, the browser automatically includes them

  // ^^ at the moment we are including a TOKEN in the cookies
  // Django doesn't understand this and expects to read a token as the authorization header
  // OR be the one managing the cookies for the session
  // since both auth methods are baked in its difficult for us to extract a TOKEN from the cookies
  // For now I am reinserting the authorization headers
  config.headers.Authorization = "Token " + getCookie("auth_token");

  // Add CSRF token for non-GET requests
  if (config.method !== 'get') {
    const csrfToken = getCookie('csrftoken');
    if (csrfToken) {
      config.headers['X-CSRFToken'] = csrfToken;
    }
  }

  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      // Clear authentication cookies on unauthorized response
      // authCookies.clear()
      window.dispatchEvent(new Event("auth:changed"))
    }
    return Promise.reject(err)
  }
)
