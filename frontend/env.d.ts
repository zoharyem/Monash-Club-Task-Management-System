/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_API_URL: string
    readonly VITE_AUTH_MODE?: "none" | "jwt" | "cookie"

}
interface ImportMeta {
    readonly env: ImportMetaEnv
}
