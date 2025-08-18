import axios from "axios"

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL : "api", // works as a relative path in production
  withCredentials: import.meta.env.VITE_AUTH_MODE === "cookie",
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token")
  if (token) config.headers.Authorization = `Token ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      localStorage.removeItem("access_token")
      localStorage.removeItem("auth_user")
      window.dispatchEvent(new Event("auth:changed"))
    }
    return Promise.reject(err)
  }
)
