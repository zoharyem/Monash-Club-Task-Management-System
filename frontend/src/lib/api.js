export const API_BASE = import.meta.env.VITE_API_URL
export const apiGet = (path, init) => fetch(`${API_BASE}${path}`, init)
