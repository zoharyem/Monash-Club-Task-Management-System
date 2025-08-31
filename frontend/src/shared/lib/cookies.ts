/**
 * Cookie utility functions for secure authentication storage
 */

interface CookieOptions {
  expires?: Date
  maxAge?: number
  path?: string
  domain?: string
  secure?: boolean
  sameSite?: 'Strict' | 'Lax' | 'None'
  httpOnly?: boolean
}

const DEFAULT_OPTIONS: CookieOptions = {
  path: '/',
  secure: import.meta.env.PROD, // Only secure in production
  sameSite: 'Lax',
  maxAge: 7 * 24 * 60 * 60, // 7 days default
}

/**
 * Set a cookie with the given name, value, and options
 */
export function setCookie(
  name: string, 
  value: string, 
  options: CookieOptions = {}
): void {
  const opts = { ...DEFAULT_OPTIONS, ...options }
  
  let cookieString = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`
  
  if (opts.expires) {
    cookieString += `; expires=${opts.expires.toUTCString()}`
  }
  
  if (opts.maxAge) {
    cookieString += `; max-age=${opts.maxAge}`
  }
  
  if (opts.path) {
    cookieString += `; path=${opts.path}`
  }
  
  if (opts.domain) {
    cookieString += `; domain=${opts.domain}`
  }
  
  if (opts.secure) {
    cookieString += '; secure'
  }
  
  if (opts.sameSite) {
    cookieString += `; samesite=${opts.sameSite}`
  }
  
  document.cookie = cookieString
}

/**
 * Get a cookie value by name
 */
export function getCookie(name: string): string | null {
  const nameEQ = `${encodeURIComponent(name)}=`
  const cookies = document.cookie.split(';')
  
  for (let i = 0; i < cookies.length; i++) {
    let cookie = cookies[i]
    while (cookie.charAt(0) === ' ') {
      cookie = cookie.substring(1, cookie.length)
    }
    if (cookie.indexOf(nameEQ) === 0) {
      return decodeURIComponent(cookie.substring(nameEQ.length, cookie.length))
    }
  }
  return null
}

/**
 * Delete a cookie by setting it to expire in the past
 */
export function deleteCookie(name: string, options: CookieOptions = {}): void {
  const opts = { ...DEFAULT_OPTIONS, ...options }
  setCookie(name, '', { ...opts, maxAge: -1 })
}

/**
 * Check if cookies are enabled in the browser
 */
export function areCookiesEnabled(): boolean {
  try {
    setCookie('test', 'test')
    if (getCookie('test') !== 'test') return false
    deleteCookie('test')
    return true
  } catch {
    return false
  }
}

/**
 * Authentication-specific cookie functions
 */

const AUTH_TOKEN_KEY = 'auth_token'
const AUTH_USER_KEY = 'auth_user'
const AUTH_REFRESH_KEY = 'auth_refresh'

export const authCookies = {
  setToken: (token: string, options?: CookieOptions) => {
    setCookie(AUTH_TOKEN_KEY, token, {
      ...options,
      maxAge: 24 * 60 * 60, // 24 hours for access token
      sameSite: 'Strict',
    })
  },
  
  getToken: () => getCookie(AUTH_TOKEN_KEY),
  
  setRefreshToken: (token: string, options?: CookieOptions) => {
    setCookie(AUTH_REFRESH_KEY, token, {
      ...options,
      maxAge: 7 * 24 * 60 * 60, // 7 days for refresh token
      sameSite: 'Strict',
    })
  },
  
  getRefreshToken: () => getCookie(AUTH_REFRESH_KEY),
  
  setUser: (user: any, options?: CookieOptions) => {
    setCookie(AUTH_USER_KEY, JSON.stringify(user), {
      ...options,
      maxAge: 7 * 24 * 60 * 60, // 7 days for user data
      sameSite: 'Lax', // User data can be accessed by JS
    })
  },
  
  getUser: () => {
    const userData = getCookie(AUTH_USER_KEY)
    if (!userData) return null
    try {
      return JSON.parse(userData)
    } catch {
      return null
    }
  },
  
  clear: () => {
    deleteCookie(AUTH_TOKEN_KEY)
    deleteCookie(AUTH_REFRESH_KEY)
    deleteCookie(AUTH_USER_KEY)
  },
  
  clearToken: () => {
    deleteCookie(AUTH_TOKEN_KEY)
  },
  
  clearRefreshToken: () => {
    deleteCookie(AUTH_REFRESH_KEY)
  },
  
  clearUser: () => {
    deleteCookie(AUTH_USER_KEY)
  }
}
