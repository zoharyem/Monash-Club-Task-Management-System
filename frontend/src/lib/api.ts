export const API_BASE = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL : "api"; // this ensures everything works with relative paths in prod
export async function apiGet<T>(path: string, init?: RequestInit): Promise<T> {
    const fullpath = `${API_BASE}${path}`;
    console.log(fullpath);
    const res = await fetch(fullpath, init)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.json() as Promise<T>
}
